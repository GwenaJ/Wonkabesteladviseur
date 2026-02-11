import type { Express } from "express";
import { createServer, type Server } from "http";
import { getWonkaPublishers, getAllPublishers, testRetoolConnection } from "./retool-db";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/publishers", async (_req, res) => {
    try {
      const publishers = await getWonkaPublishers();
      res.json({ publishers });
    } catch (error: any) {
      res.status(500).json({
        message: "Kon de uitgeverslijst niet ophalen uit de database.",
        error: error.message,
      });
    }
  });

  app.get("/api/all-publishers", async (_req, res) => {
    try {
      const publishers = await getAllPublishers();
      res.json({ publishers });
    } catch (error: any) {
      res.status(500).json({
        message: "Kon de uitgeverslijst niet ophalen uit de database.",
        error: error.message,
      });
    }
  });

  app.get("/api/health", async (_req, res) => {
    try {
      const dbConnected = await testRetoolConnection();
      res.json({
        status: "ok",
        database: dbConnected ? "connected" : "disconnected",
      });
    } catch {
      res.json({
        status: "ok",
        database: "disconnected",
      });
    }
  });

  return httpServer;
}
