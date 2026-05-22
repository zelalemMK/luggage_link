import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertShipmentSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  const httpServer = createServer(app);

  // ── Shipment routes ────────────────────────────────────────────────────────

  // Public: track by tracking number
  app.get("/api/shipments/track/:trackingNumber", async (req, res) => {
    try {
      const shipment = await storage.getShipmentByTrackingNumber(
        req.params.trackingNumber.toUpperCase(),
      );
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }
      // Return limited public fields
      res.json({
        trackingNumber: shipment.trackingNumber,
        status: shipment.status,
        statusNotes: shipment.statusNotes,
        recipientName: shipment.recipientName,
        deliveryCity: shipment.deliveryCity,
        estimatedDeliveryDate: shipment.estimatedDeliveryDate,
        createdAt: shipment.createdAt,
        updatedAt: shipment.updatedAt,
      });
    } catch {
      res.status(500).json({ message: "Failed to track shipment" });
    }
  });

  // Admin: get all shipments
  app.get("/api/shipments", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (!req.user!.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const all = await storage.getAllShipments();
      res.json(all);
    } catch {
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  // Customer: get my shipments
  app.get("/api/shipments/my", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const mine = await storage.getShipmentsByUserId(req.user!.id);
      res.json(mine);
    } catch {
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  // Get single shipment (owner or admin)
  app.get("/api/shipments/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const shipment = await storage.getShipment(parseInt(req.params.id));
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }
      if (shipment.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Not authorized" });
      }
      res.json(shipment);
    } catch {
      res.status(500).json({ message: "Failed to fetch shipment" });
    }
  });

  // Customer: create shipment
  app.post("/api/shipments", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const data = insertShipmentSchema.parse(req.body);
      const shipment = await storage.createShipment(data, req.user!.id);
      res.status(201).json(shipment);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      res.status(500).json({ message: "Failed to create shipment" });
    }
  });

  // Admin: update shipment status
  app.put("/api/shipments/:id/status", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (!req.user!.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const { status, statusNotes } = req.body;
      const validStatuses = ["pending", "picked_up", "in_transit", "arrived", "delivered", "cancelled"];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const updated = await storage.updateShipmentStatus(
        parseInt(req.params.id),
        status,
        statusNotes,
      );
      if (!updated) return res.status(404).json({ message: "Shipment not found" });
      res.json(updated);
    } catch {
      res.status(500).json({ message: "Failed to update status" });
    }
  });

  // Admin: update shipment (price, dates, etc.)
  app.put("/api/shipments/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (!req.user!.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const updated = await storage.updateShipment(
        parseInt(req.params.id),
        req.body,
      );
      if (!updated) return res.status(404).json({ message: "Shipment not found" });
      res.json(updated);
    } catch {
      res.status(500).json({ message: "Failed to update shipment" });
    }
  });

  // Get user profile (public)
  app.get("/api/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(parseInt(req.params.id));
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImage: user.profileImage,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
      });
    } catch {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  return httpServer;
}
