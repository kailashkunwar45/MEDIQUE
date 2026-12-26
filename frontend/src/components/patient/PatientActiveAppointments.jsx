import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, Bell, FileText, MessageSquare, QrCode, Clock } from "lucide-react";
import { StatusBadge, PaymentBadge } from "./PatientStatusBadges";
import { formatDoctorName } from "@/lib/utils";

// component displaying all active/confirmed appointments for patient
export default function PatientActiveAppointments({
  appointments,
  queueStatusMap,
  unreadCounts,
  cancelAppointment,
  setViewingPrescription,
}) {
  const activeAppointments = appointments.filter(
    (a) => a.status === "pending" || a.status === "confirmed"
  );

  if (activeAppointments.length === 0) {
    return (
      <div className="text-center py-24 bg-slate-50/50 rounded-[28px] border border-dashed border-slate-200">
        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No active encounters found.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {activeAppointments.map((a) => {
        const queueKey = `${a.hospitalId?._id}_${a.doctorId?._id}`;
        const queueInfo = queueStatusMap[queueKey];

        return (
          <Card
            key={a._id}
            className="rounded-[24px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
          >
            {/* top header with doctor and status badges */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <Link
                to={`/doctors?id=${a.doctorId?._id || a.doctorId}`}
                className="flex items-center gap-4 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#1E3A8A] flex items-center justify-center font-black text-xl border border-indigo-100 group-hover:bg-indigo-100 transition-colors">
                  {formatDoctorName(a.doctorId?.name).replace(/^Dr\.?\s+/i, "")[0]?.toUpperCase() || "D"}
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#0F172A] uppercase group-hover:text-[#1E3A8A] group-hover:underline transition-colors">
                    {formatDoctorName(a.doctorId?.name)}
                  </h3>
                  <p className="text-xs text-[#1E3A8A] font-bold uppercase">
                    {a.doctorId?.specialization || "Doctor"} · {a.hospitalId?.name || "Facility"}
                  </p>
                </div>
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={a.status} />
                <PaymentBadge
                  status={a.paymentStatus}
                  method={a.paymentMethod}
                  amount={a.appointmentFee || a.doctorId?.appointmentFee}
                />
              </div>
            </div>

            {/* details grid: token number, date, time, live queue */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">
                  Token Number
                </span>
                <span className="text-sm font-black text-[#0F172A]">
                  {a.status === "confirmed" && a.tokenNumber ? `#${a.tokenNumber}` : "Pending Approval"}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">
                  Encounter Date
                </span>
                <span className="text-xs font-bold text-[#0F172A]">
                  {new Date(a.date).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">
                  Appointment Time
                </span>
                <span className="text-xs font-bold text-[#1E3A8A]">
                  {a.status === "confirmed" && a.appointmentTime ? a.appointmentTime : "Awaiting Doctor"}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">
                  Now Serving
                </span>
                <span className="text-sm font-black text-emerald-600">
                  {a.status === "confirmed" && queueInfo?.currentToken ? `#${queueInfo.currentToken}` : "—"}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">
                  Waiting Queue
                </span>
                <span className="text-xs font-bold text-[#0F172A]">
                  {a.status === "confirmed" && queueInfo?.totalTokens ? `${queueInfo.totalTokens} / 8` : "Standby"}
                </span>
              </div>
            </div>

            {/* action buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                {a.status === "confirmed" && (
                  <Link to="/chat">
                    <Button
                      variant="outline"
                      className="rounded-xl text-xs font-bold border-indigo-200 text-indigo-600 hover:bg-indigo-50 relative"
                    >
                      <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                      Chat Doctor
                      {unreadCounts[a._id] > 0 && (
                        <span className="ml-1.5 px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[8px] font-black">
                          {unreadCounts[a._id]}
                        </span>
                      )}
                    </Button>
                  </Link>
                )}
              </div>

              {a.status === "pending" && (
                <Button
                  variant="outline"
                  className="rounded-xl text-xs font-bold text-rose-500 border-rose-200 hover:bg-rose-50"
                  onClick={() => cancelAppointment(a._id)}
                >
                  Cancel Protocol
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
