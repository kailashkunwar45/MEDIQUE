// color-coded appointment status badge for patients
export function StatusBadge({ status }) {
  const map = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    confirmed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    cancelled: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    declined: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  };
  const labelMap = {
    completed: "Completed Appointment",
    cancelled: "Cancelled Appointment",
    declined: "Declined Appointment",
  };

  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border capitalize ${map[status] || "bg-slate-100 text-slate-600"}`}>
      {labelMap[status] || status}
    </span>
  );
}

// payment status badge with payment method indicator
export function PaymentBadge({ status, method, amount }) {
  return (
    <span
      className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
        status === "paid"
          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
      }`}
    >
      {status === "paid" ? "✓ PAID" : "⏳ UNPAID"} {amount ? `(Rs. ${amount})` : ""} ·{" "}
      {method === "online" ? "Online" : "Cash on Checkup"}
    </span>
  );
}
