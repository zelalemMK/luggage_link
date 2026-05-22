import { pgTable, text, serial, integer, boolean, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ------------------ User schema ------------------
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  firebaseUid: text("firebase_uid").unique().notNull(),
  email: text("email").notNull().unique(),
  password: text("password").default(""),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  profileImage: text("profile_image"),
  isVerified: boolean("is_verified").default(false),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// ------------------ Email verification ------------------
export const emailVerifications = pgTable("email_verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
});

// ------------------ Shipment schema ------------------
// Statuses: pending | picked_up | in_transit | arrived | delivered | cancelled
export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  trackingNumber: text("tracking_number").notNull().unique(),
  userId: integer("user_id").notNull().references(() => users.id),

  // Sender (US side)
  senderName: text("sender_name").notNull(),
  senderPhone: text("sender_phone").notNull(),
  senderEmail: text("sender_email").notNull(),
  pickupAddress: text("pickup_address").notNull(),
  pickupCity: text("pickup_city").notNull(),
  pickupState: text("pickup_state").notNull(),
  pickupZip: text("pickup_zip").notNull(),

  // Recipient (Ethiopia side)
  recipientName: text("recipient_name").notNull(),
  recipientPhone: text("recipient_phone").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryCity: text("delivery_city").notNull(),

  // Package details
  weight: real("weight").notNull(),
  dimensions: jsonb("dimensions")
    .$type<{ length: number; width: number; height: number }>()
    .default(null),
  itemsDescription: text("items_description").notNull(),
  packageType: text("package_type").notNull(),
  declaredValue: real("declared_value").default(0),

  // Logistics
  estimatedPickupDate: timestamp("estimated_pickup_date").default(null),
  estimatedDeliveryDate: timestamp("estimated_delivery_date").default(null),
  status: text("status").default("pending"),
  statusNotes: text("status_notes").default(null),

  // Payment
  price: real("price").default(0),
  paymentStatus: text("payment_status").default("unpaid"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").default(null),
});

// ------------------ Insert schemas ------------------
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  isVerified: true,
  isAdmin: true,
});

export const insertShipmentSchema = createInsertSchema(shipments)
  .omit({
    id: true,
    trackingNumber: true,
    userId: true,
    status: true,
    paymentStatus: true,
    price: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    weight: z.number().positive("Weight must be greater than 0"),
    senderPhone: z.string().min(7, "Valid phone number required"),
    recipientPhone: z.string().min(7, "Valid phone number required"),
    pickupZip: z.string().min(5, "Valid ZIP code required"),
  });

// ------------------ Types ------------------
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipments.$inferSelect;
