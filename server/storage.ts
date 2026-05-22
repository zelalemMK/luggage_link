import {
  users,
  emailVerifications,
  shipments,
  type User,
  type Shipment,
  type InsertUser,
  type InsertShipment,
} from "@shared/schema";

import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import session from "express-session";
import createMemoryStore from "memorystore";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc } from "drizzle-orm";
import pkg from "pg";
import { DATABASE_URL } from "./env";

const { Pool } = pkg;
const scryptAsync = promisify(scrypt);
const MemoryStore = createMemoryStore(session);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
});

export const db = drizzle(pool);

// ------------------ Email verification helpers ------------------
export async function createEmailVerificationToken(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60);
  await db.insert(emailVerifications).values({ userId, token, expiresAt });
  return token;
}

export async function getVerificationByToken(token: string) {
  const [record] = await db
    .select()
    .from(emailVerifications)
    .where(eq(emailVerifications.token, token))
    .limit(1);
  return record;
}

export async function verifyUserEmail(userId: number) {
  await db.update(users).set({ isVerified: true }).where(eq(users.id, userId));
  await db.delete(emailVerifications).where(eq(emailVerifications.userId, userId));
}

// ------------------ Tracking number generator ------------------
function generateTrackingNumber(): string {
  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `LL-${datePart}-${rand}`;
}

// ------------------ Postgres Storage ------------------
export class PostgresStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new MemoryStore({ checkPeriod: 86400000 });
  }

  // ------------------ User operations ------------------
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()));
    return user;
  }

  async getUserByFirebaseUid(uid: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.firebaseUid, uid));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({ ...userData, isVerified: false, isAdmin: false })
      .returning();
    return user;
  }

  // ------------------ Shipment operations ------------------
  async getShipment(id: number): Promise<Shipment | undefined> {
    const [shipment] = await db
      .select()
      .from(shipments)
      .where(eq(shipments.id, id));
    return shipment;
  }

  async getShipmentByTrackingNumber(trackingNumber: string): Promise<Shipment | undefined> {
    const [shipment] = await db
      .select()
      .from(shipments)
      .where(eq(shipments.trackingNumber, trackingNumber));
    return shipment;
  }

  async getShipmentsByUserId(userId: number): Promise<Shipment[]> {
    return db
      .select()
      .from(shipments)
      .where(eq(shipments.userId, userId))
      .orderBy(desc(shipments.createdAt));
  }

  async getAllShipments(): Promise<Shipment[]> {
    return db.select().from(shipments).orderBy(desc(shipments.createdAt));
  }

  async createShipment(data: InsertShipment, userId: number): Promise<Shipment> {
    const trackingNumber = generateTrackingNumber();
    const [shipment] = await db
      .insert(shipments)
      .values({
        ...data,
        userId,
        trackingNumber,
        status: "pending",
        paymentStatus: "unpaid",
      })
      .returning();
    return shipment;
  }

  async updateShipment(id: number, data: Partial<Shipment>): Promise<Shipment | undefined> {
    const [updated] = await db
      .update(shipments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(shipments.id, id))
      .returning();
    return updated;
  }

  async updateShipmentStatus(
    id: number,
    status: string,
    statusNotes?: string,
  ): Promise<Shipment | undefined> {
    const [updated] = await db
      .update(shipments)
      .set({ status, statusNotes: statusNotes ?? null, updatedAt: new Date() })
      .where(eq(shipments.id, id))
      .returning();
    return updated;
  }
}

export const storage = new PostgresStorage();
