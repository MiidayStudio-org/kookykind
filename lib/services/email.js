export async function sendTransactionalEmail({ to, subject, html }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.includes("placeholder")) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV_EMAIL] To: ${to} | Subject: ${subject}`);
    }
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "KOOKY + KIND <hello@kookykind.com>",
        to: [to],
        subject,
        html,
      }),
    });
    return { sent: res.ok };
  } catch (err) {
    console.error("[EMAIL_ERROR]", err);
    return { sent: false, reason: err.message };
  }
}

export function renderOrderConfirmationHtml(order) {
  const itemsHtml = (order.items || [])
    .map(
      (i) =>
        `<li>${i.quantity}x <strong>${i.productName}</strong> (${i.variantName || ""}) — ₹${(
          i.totalCents / 100
        ).toFixed(2)}</li>`
    )
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#141414;">
      <h2 style="color:#FF5500;">KOOKY + KIND — Order Confirmed</h2>
      <p>Your order <strong>${order.orderNumber}</strong> is confirmed and heading to our hearth bakers.</p>
      <ul>${itemsHtml}</ul>
      <p><strong>Total Paid:</strong> ₹${(order.totalCents / 100).toFixed(2)}</p>
      <p>Track your order anytime at ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/orders/track?order=${order.orderNumber}</p>
    </div>
  `;
}
