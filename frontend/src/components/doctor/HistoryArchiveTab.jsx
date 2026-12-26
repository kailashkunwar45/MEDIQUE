import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { History, Printer, FileText, Trash2 } from "lucide-react";
import StatusBadge from "./StatusBadge";

// tab showing past completed, declined, and cancelled encounters
export default function HistoryArchiveTab({ dash }) {
  const {
    past,
    selectedHistoryIds,
    toggleHistorySelection,
    expandedAppointmentId,
    setExpandedAppointmentId,
    handleViewPrescription,
    setPrescriptionModalAppt,
    deleteHistory,
    reconnectWithPatient,
    loading,
  } = dash;

  // show empty archive message if no records
  if (past.length === 0) {
    return (
      <div className="text-center py-32 bg-white rounded-[32px] border border-dashed border-slate-200 shadow-sm">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <History className="text-slate-300 w-10 h-10" />
        </div>
        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">
          Archive empty. No historical encounters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {past.map((a) => {
        const isSelected = selectedHistoryIds.includes(a._id);
        const isExpanded = expandedAppointmentId === a._id;

        return (
          <Card
            key={a._id}
            className={`rounded-[24px] border ${
              isSelected ? "border-rose-400 bg-rose-50/20" : "border-slate-100 bg-white"
            } shadow-sm hover:shadow-xl transition-all cursor-pointer group`}
            onClick={() => setExpandedAppointmentId(isExpanded ? null : a._id)}
          >
            {/* card header row */}
            <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                {/* select checkbox */}
                <div
                  className={`w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                    isSelected ? "bg-rose-500 border-rose-500" : "bg-white border-slate-300"
                  }`}
                  onClick={(e) => toggleHistorySelection(a._id, e)}
                >
                  {isSelected && <div className="w-3 h-3 bg-white rounded-sm" />}
                </div>

                {/* patient initial badge */}
                <div
                  className={`w-14 h-14 rounded-[18px] flex items-center justify-center font-black text-xl shadow-inner border ${
                    a.status === "completed"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                      : "bg-rose-50 text-rose-500 border-rose-100"
                  }`}
                >
                  {a.patientId.name[0]}
                </div>

                {/* patient name and date */}
                <div>
                  <span className="font-black text-[#0F172A] text-lg block tracking-tight uppercase group-hover:text-[#1E3A8A] transition-colors">
                    {a.patientId.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    {new Date(a.date).toDateString()} · {a.hospitalId.name}
                  </span>
                </div>
              </div>

              {/* status badges and inline delete */}
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={a.status} />
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-[12px] font-black uppercase text-[9px] tracking-widest text-rose-500 border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  onClick={(e) => { e.stopPropagation(); deleteHistory([a._id]); }}
                  disabled={loading}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                </Button>
              </div>
            </div>

            {/* expanded details drawer */}
            {isExpanded && (
              <div className="p-10 pt-4 border-t border-slate-50 bg-slate-50/30 animate-in slide-in-from-top-4 duration-500 rounded-b-[24px]">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                  <div className="space-y-2">
                    <span className="opacity-60 block">Identity Link</span>
                    <span className="text-[#0F172A] block truncate">{a.patientId.email}</span>
                  </div>
                  <div className="space-y-2">
                    <span className="opacity-60 block">Secure Line</span>
                    <span className="text-[#0F172A]">{a.patientId.phone || "N/A"}</span>
                  </div>
                  <div className="space-y-2">
                    <span className="opacity-60 block">Archive Ref</span>
                    <span className="text-[#1E3A8A]">#{a._id.slice(-8).toUpperCase()}</span>
                  </div>
                  <div className="space-y-2">
                    <span className="opacity-60 block">Settlement Status</span>
                    <span className="text-emerald-600">{a.paymentStatus}</span>
                  </div>
                </div>

                {/* clinical notes if completed */}
                {a.status === "completed" && (
                  <>
                    <div className="pt-8 border-t border-slate-100">
                      <Label className="text-[10px] font-black uppercase text-[#D4AF37] tracking-[0.2em] mb-4 block">
                        Clinical Archive Data
                      </Label>
                      <div className="p-8 rounded-[24px] bg-white border border-slate-100 text-sm text-slate-600 italic whitespace-pre-wrap leading-loose shadow-inner">
                        "{a.doctorNotes || "No clinical data was archived for this encounter sequence."}"
                      </div>
                    </div>

                    <div className="pt-6 mt-4 flex flex-wrap justify-end gap-3">
                      <Button
                        variant="outline"
                        className="rounded-[14px] font-black uppercase text-[10px] tracking-widest text-purple-600 border-purple-200 hover:bg-purple-50"
                        onClick={(e) => { e.stopPropagation(); handleViewPrescription(a._id); }}
                      >
                        <Printer className="w-3.5 h-3.5 mr-1.5" /> View Rx
                      </Button>
                      <Button
                        variant="outline"
                        className="rounded-[14px] font-black uppercase text-[10px] tracking-widest text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={(e) => { e.stopPropagation(); setPrescriptionModalAppt(a); }}
                      >
                        <FileText className="w-3.5 h-3.5 mr-1.5" /> Edit Rx
                      </Button>
                      <Button
                        variant="outline"
                        className="rounded-[14px] font-black uppercase text-[10px] tracking-widest text-rose-500 border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        onClick={(e) => { e.stopPropagation(); deleteHistory([a._id]); }}
                        disabled={loading}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </Button>
                      <Button
                        className="rounded-[14px] font-black uppercase text-[10px] tracking-widest bg-[#1E3A8A] text-white shadow-md hover:bg-[#2563EB]"
                        onClick={(e) => { e.stopPropagation(); reconnectWithPatient(a.patientId._id); }}
                        disabled={loading}
                      >
                        Reconnect & Chat
                      </Button>
                    </div>
                  </>
                )}

                {/* delete record button if not completed */}
                {a.status !== "completed" && (
                  <div className="pt-6 mt-6 flex justify-end">
                    <Button
                      variant="outline"
                      className="rounded-[14px] font-black uppercase text-[10px] tracking-widest text-rose-500 border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      onClick={(e) => { e.stopPropagation(); deleteHistory([a._id]); }}
                      disabled={loading}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete Record
                    </Button>
                  </div>
                )}

                {/* cancellation reason if cancelled */}
                {a.status === "cancelled" && a.cancellationReason && (
                  <div className="pt-8 border-t border-slate-100">
                    <Label className="text-[10px] font-black uppercase text-rose-500 tracking-[0.2em] mb-4 block">
                      Cancellation Reason
                    </Label>
                    <div className="p-8 rounded-[24px] bg-rose-50/50 border border-rose-100 text-sm text-rose-500 italic leading-loose shadow-inner">
                      "{a.cancellationReason}"
                    </div>
                  </div>
                )}

                {/* decline reason if declined */}
                {a.status === "declined" && a.declineReason && (
                  <div className="pt-8 border-t border-slate-100">
                    <Label className="text-[10px] font-black uppercase text-rose-500 tracking-[0.2em] mb-4 block">
                      Termination Reason
                    </Label>
                    <div className="p-8 rounded-[24px] bg-rose-50/50 border border-rose-100 text-sm text-rose-400 italic leading-loose shadow-inner">
                      "{a.declineReason}"
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
