import cors from "cors";
import crypto from "node:crypto";
import dotenv from "dotenv";
import express from "express";
import Razorpay from "razorpay";

dotenv.config();

const app = express();

const port = Number(
  process.env.RAZORPAY_SERVER_PORT ?? process.env.PORT ?? 8787,
);
const keyId = (process.env.RAZORPAY_KEY_ID ?? "").trim();
const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? "").trim();
const defaultAmountPaise = Number(
  process.env.RAZORPAY_DEFAULT_AMOUNT_PAISE ?? 50000,
);

const allowedOrigins = [
  "http://localhost:8081",
  "http://localhost:3000",
  "http://mucc.jhet.com",
];
// const allowedOrigins = (
//   process.env.RAZORPAY_FRONTEND_ORIGIN ?? "http://mucc.jhet.com"
// )
//   .split(",")
//   .map((origin) => origin.trim())
//   .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed by CORS"));
    },
  }),
);
app.use(express.json());

const hasCredentials = () => Boolean(keyId && keySecret);

const getRazorpayClient = () =>
  new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.get("/api/razorpay/key", (_req, res) => {
  if (!keyId) {
    res.status(500).json({ message: "RAZORPAY_KEY_ID is not configured." });
    return;
  }

  res.status(200).json({ keyId });
});

app.post("/api/razorpay", async (req, res) => {
  if (!hasCredentials()) {
    res
      .status(500)
      .json({ message: "Razorpay credentials are not configured on server." });
    return;
  }
  console.log("Received order creation request:", req.body);

  const applicationId = String(req.body?.applicationId ?? "").trim();
  const currency = String(req.body?.currency ?? "INR").trim() || "INR";
  const amountInput = Number(req.body?.amount ?? defaultAmountPaise);
  const amount =
    Number.isFinite(amountInput) && amountInput > 0
      ? Math.round(amountInput)
      : defaultAmountPaise;
  const notes = {
    applicationId,
    ...(req.body?.notes && typeof req.body.notes === "object"
      ? req.body.notes
      : {}),
  };

  try {
    console.log("Creating Razorpay order with:", {
      amount,
      currency,
      applicationId,
      notes,
    });
    const order = await getRazorpayClient().orders.create({
      amount,
      currency,
      receipt: applicationId
        ? `app_${applicationId.slice(0, 30)}`
        : `rcpt_${Date.now()}`,
      notes,
    });
    console.log("Razorpay order created:", order);

    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      status: order.status,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create Razorpay order.";
    console.error("Error creating Razorpay order:", error);
    res.status(500).json({ message });
  }
});

const verifyPaymentHandler = (req, res) => {
  if (!hasCredentials()) {
    res
      .status(500)
      .json({ message: "Razorpay credentials are not configured on server." });
    return;
  }

  const orderId = String(req.body?.razorpay_order_id ?? "").trim();
  const paymentId = String(req.body?.razorpay_payment_id ?? "").trim();
  const signature = String(req.body?.razorpay_signature ?? "").trim();

  console.log("Received payment verification request:", {
    orderId,
    paymentId,
    signature,
  });
  if (!orderId || !paymentId || !signature) {
    res.status(400).json({
      verified: false,
      message: "Missing Razorpay payment verification fields.",
    });
    return;
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const providedBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");

  const isValid =
    providedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, expectedBuffer);

  if (!isValid) {
    res
      .status(400)
      .json({ verified: false, message: "Invalid Razorpay signature." });
    return;
  }

  res.status(200).json({ verified: true });
};

app.post("/api/razorpay/verify", verifyPaymentHandler);
app.post("/api/razorpay/verify-payment", verifyPaymentHandler);

app.use((err, _req, res, _next) => {
  if (err instanceof Error && err.message.includes("CORS")) {
    res.status(403).json({ message: err.message });
    return;
  }

  res.status(500).json({ message: "Unexpected server error." });
});

// module.exports = app; // Export for Vercel
export default app;
app.listen(port, () => {
  console.log(`Razorpay server running on http://localhost:${port}`);
  if (!hasCredentials()) {
    console.warn(
      "Missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET environment variables.",
    );
  }
});
