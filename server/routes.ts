import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertQRCodeSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  app.get("/api/qrcodes", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }
    const qrCodes = await storage.getQRCodesByUser(req.user!.id);
    res.json(qrCodes);
  });

  app.post("/api/qrcodes", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    const parseResult = insertQRCodeSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).send(parseResult.error.errors[0]?.message || "Invalid data");
    }

    const count = await storage.countQRCodesByUser(req.user!.id);
    if (count >= 100) {
      return res.status(400).send("You've reached the limit of 100 QR codes.");
    }

    if (parseResult.data.type === "URL") {
      const urlPattern = /^https?:\/\/.+/;
      if (!urlPattern.test(parseResult.data.content)) {
        return res.status(400).send("Please enter a valid URL starting with http:// or https://");
      }
    }

    if (parseResult.data.content.length > 500) {
      return res.status(400).send("Content cannot exceed 500 characters.");
    }

    const qrCode = await storage.createQRCode({
      ...parseResult.data,
      ownerUserId: req.user!.id,
    });

    res.status(201).json(qrCode);
  });

  app.delete("/api/qrcodes/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).send("Invalid QR code ID");
    }

    const qrCode = await storage.getQRCode(id);
    if (!qrCode) {
      return res.status(404).send("QR code not found");
    }

    if (qrCode.ownerUserId !== req.user!.id) {
      return res.status(403).send("You don't have permission to delete this QR code");
    }

    await storage.deleteQRCode(id);
    res.sendStatus(200);
  });

  return httpServer;
}
