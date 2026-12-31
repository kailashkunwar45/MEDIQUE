import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CalendarX, Clock } from "lucide-react";
import { formatDoctorName } from "@/lib/utils";

const STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-600 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-600 border-emerald-200",
  completed: "bg-blue-50 text-blue-600 border-blue-200",
  cancelled: "bg-rose-50 text-rose-600 border-rose-200",
  declined: "bg-slate-50 text-slate-500 border-slate-200",
};

// tab for super admin to view all appointments and cancel pending or accepted ones
export default function AppointmentsTab({
  appointments,
  cancellingApptId,
  setCancellingApptId,
  cancelApptReason,
  setCancelApptReason,
  handleCancelAppointment,
}) {
  if (appointments.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-[28px] border border-dashed border-slate-200">
        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No appointments found in the system.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {appointments.map((a) => {
        const canCancel = a.status === "pending" || a.status === "confirmed";
        const isCancelling = cancellingApptId === a._id;

        return (
          <Card key={a._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-black text-[#0F172A] uppercase">
                    {a.patientId?.name || "Unknown Patient"}
                  </h3>
                  <Badge className={`text-[9px] font-black uppercase border ${STATUS_STYLE[a.status] || "bg-slate-50 text-slate-600"}`}>
                    {a.status === "confirmed" ? "Accepted" : a.status}
                  </Badge>
                  {a.tokenNumber ? (
                    <Badge variant="outline" className="text-[9px] font-black uppercase border-indigo-200 text-[#1E3A8A]">
                      Token #{a.tokenNumber}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-slate-500 font-bold">
                  {formatDoctorName(a.doctorId?.name)} · {a.hospitalId?.name || "Hospital"} ·{" "}
                  {new Date(a.date).toLocaleDateString()}
                  {a.appointmentTime ? ` at ${a.appointmentTime}` : ""}
                </p>
                {a.cancellationReason && a.status === "cancelled" && (
                  <p className="text-[11px] text-rose-500 font-medium">
                    Reason: {a.cancellationReason}
                  </p>
                )}
              </div>

              {canCancel && (
                isCancelling ? (
                  <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <Input
                      placeholder="Cancellation reason (optional)..."
                      value={cancelApptReason}
                      onChange={(e) => setCancelApptReason(e.target.value)}
                      className="rounded-xl text-xs h-10 border-slate-200 min-w-[200px]"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-xl text-xs"
                        onClick={() => {
                          setCancellingApptId(null);
                          setCancelApptReason("");
                        }}
                      >
                        Back
                      </Button>
                      <Button
                        size="sm"
                        className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold"
                        onClick={() => handleCancelAppointment(a._id, cancelApptReason)}
                      >
                        Confirm Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl px-5 py-5 text-xs font-bold uppercase"
                    onClick={() => {
                      setCancellingApptId(a._id);
                      setCancelApptReason("");
                    }}
                  >
                    <CalendarX className="w-4 h-4 mr-1.5" /> Cancel Appointment
                  </Button>
                )
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
