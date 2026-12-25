import { Buffer } from "node:buffer";
import crypto from "node:crypto";
import process from "node:process";
import express from "express";
import Razorpay from "razorpay";

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  console.error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in .env");
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

const app = express();
app.use(express.json());

app.post("/api/create-order", async (req, res) => {
  const { amount, currency = "INR", receipt = `rcpt_${Date.now()}` } = req.body ?? {};

  if (!Number.isInteger(amount) || amount < 100) {
    return res.status(400).json({ error: "Amount must be at least 100 paise" });
  }

  try {
    const order = await razorpay.orders.create({ amount, currency, receipt });
    res.json({ order_id: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error("Create order failed:", error.error ?? error);
    if (error.statusCode === 401) {
      return res.status(401).json({ error: "Razorpay authentication failed. Check your API keys." });
    }
    res.status(500).json({ error: "Could not create order" });
  }
});

app.post("/api/verify-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, error: "Missing payment fields" });
  }

  const expected = Buffer.from(
    crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex")
  );
  const received = Buffer.from(String(razorpay_signature));

  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
    return res.status(400).json({ success: false, error: "Signature mismatch" });
  }

  res.json({ success: true, payment_id: razorpay_payment_id });
});

app.listen(5000, () => console.log("Payment API on http://localhost:5000"));
