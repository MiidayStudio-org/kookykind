export function formatPrice(cents, currency = "INR") {
  const amount = (Number(cents) || 0) / 100;
  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export const ORDER_STATUS_LABELS = {
  PENDING: "Order Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Preparing Dough",
  BAKING: "In Hearth Oven",
  PACKED: "Packed Warm",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};
