import express from "express";
import "dotenv/config";
import cors from 'cors';
import cron from 'node-cron';

import runScraper from "./scripts/scraper.js";

//Route imports
import authRoute from "./routes/auth.js";
import catRoute from "./routes/categories.js";
import tenderRoute from "./routes/tenders.js";
import {authLimiter,scraperLimiter,apiLimiter} from "./middlewares/rateLimiter.js";
import webhookRoute from './routes/webhook.js';
import paymentRoute, { razorpayWebhookHandler } from './routes/payments.js';
import adminRoute from './routes/admin.js';
import wrapAsync from "./middlewares/wrapAsync.js";
import {dispatchWebhook} from './workers/webhookDispatcher.js';

const port = process.env.PORT || 8000;

const app=express();

app.set("trust proxy", 1);

// Mount Razorpay webhook with raw body BEFORE express.json() so HMAC signature matches
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  razorpayWebhookHandler
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or server-to-server)
    if (!origin) return callback(null, true);
    // Allow localhost, any vercel.app preview domain, or custom CLIENT_URL
    if (
      origin.includes("localhost") ||
      origin.endsWith(".vercel.app") ||
      (process.env.CLIENT_URL && origin === process.env.CLIENT_URL)
    ) {
      return callback(null, true);
    }
    return callback(new Error("Blocked by CORS"));
  },
  credentials: true,
}));

app.listen(port,()=>{
    console.log("App started");
});

app.get("/",(req,res)=>{
    res.send("App is listening");
});

// Endpoint triggered by cron-job.org or monitoring
app.get("/api/cron/scrape", scraperLimiter, async (req, res) => {
  console.log("⏰ Triggering scraper via external cron job...");
  try {
    const stats = await runScraper();
    if (!stats.success) {
      return res.status(502).json({
        message: "Scraper execution failed (possible portal block or network error)",
        stats,
      });
    }
    res.json({
      message: "Scraper executed successfully!",
      stats,
    });
  } catch (err) {
    console.error("Scraper failed:", err);
    res.status(500).json({ error: err.message });
  }
});

//Cron api for waking the dispatcher
app.get("/api/cron/dispatch-webhooks", async (req, res) => {
  console.log("⏰ Triggering dispatching webhooks via cron job...");
  try {
    await dispatchWebhook();
    res.json({
      message: "Dispatcher executed successfully!",
    });
  } catch (err) {
    console.error("Dispatcher failed:", err);
    res.status(500).json({ error: err.message });
  }
});

app.use("/api/auth",authLimiter,authRoute);
app.use('/api/categories',apiLimiter, catRoute);
app.use('/api/tenders',apiLimiter, tenderRoute);
app.use('/api/webhooks',apiLimiter,webhookRoute);
app.use('/api/payments', apiLimiter, paymentRoute);
app.use('/api/admin', apiLimiter, adminRoute);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});