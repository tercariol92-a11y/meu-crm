import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gupshup Configuration
  const GUPSHUP_API_KEY = process.env.GUPSHUP_API_KEY;
  const GUPSHUP_APP_NAME = process.env.GUPSHUP_APP_NAME;
  const GUPSHUP_SOURCE = process.env.GUPSHUP_SOURCE;

  // 1. Integration backend with Gupshup
  const sendGupshupTemplate = async (destination: string, templateName: string, params: string[]) => {
    if (!GUPSHUP_API_KEY || !GUPSHUP_APP_NAME || !GUPSHUP_SOURCE) {
      console.error("Gupshup credentials missing");
      throw new Error("Gupshup configuration missing");
    }

    const url = "https://api.gupshup.io/wa/api/v1/template/msg";
    
    // Format destination (ensure it has country code)
    const formattedDestination = destination.startsWith("55") ? destination : `55${destination}`;

    const data = new URLSearchParams();
    data.append("source", GUPSHUP_SOURCE);
    data.append("destination", formattedDestination);
    data.append("template", JSON.stringify({
      id: templateName, // Note: Gupshup often uses template ID or name depending on the app type
      params: params
    }));
    data.append("appname", GUPSHUP_APP_NAME);

    try {
      console.log(`Sending WhatsApp template ${templateName} to ${formattedDestination}...`);
      const response = await axios.post(url, data, {
        headers: {
          "Cache-Control": "no-cache",
          "Content-Type": "application/x-www-form-urlencoded",
          "apikey": GUPSHUP_API_KEY
        }
      });
      console.log("Gupshup response:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Error sending Gupshup template:", error.response?.data || error.message);
      throw error;
    }
  };

  // 3. Endpoint interno para envio
  app.post("/api/whatsapp/send-template", async (req, res) => {
    const { destination, templateName, params } = req.body;

    if (!destination || !templateName) {
      return res.status(400).json({ error: "Missing destination or templateName" });
    }

    try {
      const result = await sendGupshupTemplate(destination, templateName, params || []);
      res.json({ success: true, result });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 4. Webhook para receber respostas
  app.post("/api/whatsapp/webhook", async (req, res) => {
    const payload = req.body;
    console.log("Received Gupshup Webhook:", JSON.stringify(payload, null, 2));

    // Gupshup sends different types of events (message, event, etc.)
    // We should identify the client by phone number and save the message
    // For now, we just log it as requested, preparing for future integration
    
    if (payload.type === 'message') {
      const from = payload.payload.sender.phone;
      const text = payload.payload.payload.text;
      console.log(`Message from ${from}: ${text}`);
      
      // TODO: Save to Firestore 'conversations' or 'atendimento'
      // This would require firebase-admin setup on the server
    }

    res.status(200).send("ok");
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
