import { Badge } from "@/components/ui/badge";

// simple badge component to display appointment status with custom colors
export default function StatusBadge({ status }) {
  // map status name to tailwind styles
  const map = {
    pending: "bg-amber-50 text-amber-600 border-amber-200",
    confirmed: "bg-emerald-50 text-emerald-600 border-emerald-200",
    completed: "bg-blue-50 text-blue-600 border-blue-200",
    cancelled: "bg-rose-50 text-rose-600 border-rose-200",
    declined: "bg-slate-50 text-slate-400 border-slate-200",
  };

  const labelMap = {
    completed: "Completed Appointment",
    cancelled: "Cancelled Appointment",
    declined: "Declined Appointment",
  };

  return (
    <Badge
      className={`text-[9px] font-black px-3 py-1 rounded-full border uppercase tracking-widest ${
        map[status] || "bg-slate-50 text-slate-500"
      } shadow-sm`}
    >
      {labelMap[status] || status}
    </Badge>
  );
}
