import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { History, Printer, Trash2 } from "lucide-react";
import { StatusBadge, PaymentBadge } from "./PatientStatusBadges";
import { formatDoctorName } from "@/lib/utils";

// component displaying completed/declined/cancelled past appointments
export default function PatientHistoryArchive({
  appointments,
  selectedHistoryIds,
  toggleHistorySelection,
  deleteHistory,
  expandedHistoryId,
  setExpandedHistoryId,
  setViewingPrescription,
}) {
  const pastAppointments = appointments.filter(
    (a) => a.status === "completed" || a.status === "cancelled" || a.status === "declined"
  );

  if (pastAppointments.length === 0) {
    return (
      <div className="text-center py-24 bg-slate-50/50 rounded-[28px] border border-dashed border-slate-200">
        <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          Archive empty. No historical encounters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* bulk delete button */}
      {selectedHistoryIds.length > 0 && (
        <Button
          variant="destructive"
          className="rounded-xl text-xs font-bold px-4 py-2"
          onClick={() => deleteHistory()}
        >
          <Trash2 className="w-3.5 h-3.5 mr-1.5" />
          Delete Selected ({selectedHistoryIds.length})
        </Button>
      )}

      <div className="grid gap-4">
        {pastAppointments.map((a) => {
          const isSelected = selectedHistoryIds.includes(a._id);
          const isExpanded = expandedHistoryId === a._id;

          return (
            <Card
              key={a._id}
              className={`rounded-[24px] border ${
                isSelected ? "border-rose-400 bg-rose-50/20" : "border-slate-200 bg-white"
              } p-6 shadow-sm cursor-pointer transition-all`}
              onClick={() => setExpandedHistoryId(isExpanded ? null : a._id)}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* checkbox */}
                  <div
                    className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer ${
                      isSelected ? "bg-rose-500 border-rose-500" : "bg-white border-slate-300"
                    }`}
                    onClick={(e) => toggleHistorySelection(a._id, e)}
                  >
                    {isSelected && <div className="w-2 h-2 bg-white rounded-sm" />}
                  </div>

                  <div>
                    <Link
                      to={`/doctors?id=${a.doctorId?._id || a.doctorId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-base font-black text-[#0F172A] uppercase hover:text-[#1E3A8A] hover:underline transition-colors"
                    >
                      {formatDoctorName(a.doctorId?.name)}
                    </Link>
                    <p className="text-xs text-slate-400 font-semibold">
                      {new Date(a.date).toLocaleDateString()} · {a.hospitalId?.name || "Hospital"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={a.status} />
                  <PaymentBadge status={a.paymentStatus} method={a.paymentMethod} amount={a.appointmentFee || a.doctorId?.appointmentFee} />
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-xs font-bold text-rose-500 border-rose-200 hover:bg-rose-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteHistory([a._id]);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                  </Button>
                </div>
              </div>

              {/* expanded notes / details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in duration-200">
                  {a.status === "cancelled" && a.cancellationReason && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-xs">
                      <span className="font-black uppercase text-rose-600 block mb-1">
                        Cancellation Reason:
                      </span>
                      <p className="text-rose-500 leading-relaxed">{a.cancellationReason}</p>
                    </div>
                  )}
                  {a.doctorNotes && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <span className="font-black uppercase text-[#1E3A8A] block mb-1">
                        Specialist Clinical Notes:
                      </span>
                      <p className="text-slate-600 leading-relaxed">{a.doctorNotes}</p>
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs font-bold text-rose-500 border-rose-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHistory([a._id]);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete Record
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
