export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: n % 1 === 0 ? 0 : 2, minimumFractionDigits: 0 });
export const hh = (h: number) => String(h).padStart(2, "0") + ":00";
