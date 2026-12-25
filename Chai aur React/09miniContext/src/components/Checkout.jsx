import { useState } from "react";

const AMOUNT = 50000; // in paise (₹500)

async function postJSON(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Payment server is not reachable");
  return data;
}

function Checkout() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePay = async () => {
    setLoading(true);
    setMessage("");

    try {
      if (!window.Razorpay) throw new Error("Razorpay checkout script did not load");

      const order = await postJSON("/api/create-order", { amount: AMOUNT, currency: "INR" });
      let failure = "";

      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: "Mini Context",
        description: "Test payment",
        handler: async (response) => {
          try {
            const result = await postJSON("/api/verify-payment", response);
            setMessage(`Payment successful: ${result.payment_id}`);
          } catch (error) {
            setMessage(`Verification failed: ${error.message}`);
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => {
            setMessage(failure || "Payment cancelled");
            setLoading(false);
          },
        },
      });

      rzp.on("payment.failed", (response) => {
        failure = `Payment failed: ${response.error.description}`;
        setMessage(failure);
      });

      rzp.open();
    } catch (error) {
      setMessage(error.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handlePay} disabled={loading}>
        {loading ? "Processing..." : `Pay ₹${AMOUNT / 100}`}
      </button>
      <p role="status">{message}</p>
    </div>
  );
}

export default Checkout;
