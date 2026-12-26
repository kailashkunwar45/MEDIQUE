import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock } from "lucide-react";
import StatusBadge from "./StatusBadge";

// tab showing all pending appointment requests waiting for doctor approval
export default function PendingRequestsTab({ dash }) {
  const {
    pending,
    expandedAppointmentId,
    setExpandedAppointmentId,
    hospitals,
    showDeclineInput,
    setShowDeclineInput,
    appointmentTimeMap,
    setAppointmentTimeMap,
    declineReason,
    setDeclineReason,
    changeHospital,
    declineAppointment,
    acceptAppointment,
  } = dash;

  // show empty placeholder if no pending requests
  if (pending.length === 0) {
    return (
      <div className="text-center py-32 bg-white rounded-[32px] border border-dashed border-slate-200 shadow-sm">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="text-slate-300 w-10 h-10" />
        </div>
        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">
          Frequency Clear. No pending requests.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {pending.map((a) => {
        const isExpanded = expandedAppointmentId === a._id;

        return (
          <Card
            key={a._id}
            className={`rounded-[24px] border-none shadow-[0_15px_40px_rgba(15,23,42,0.06)] bg-white overflow-hidden transition-all duration-500 ${
              isExpanded ? "scale-[1.02] shadow-2xl ring-1 ring-[#1E3A8A]/10" : "hover:scale-[1.01]"
            }`}
          >
            <div className="flex flex-col md:flex-row">
              {/* left patient info */}
              <div className="p-8 md:w-2/3 space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-[20px] bg-[#1E3A8A]/5 flex items-center justify-center text-3xl font-black text-[#1E3A8A] border border-[#1E3A8A]/10 shadow-inner">
                    {a.patientId.name[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#0F172A] tracking-tighter uppercase">
                      {a.patientId.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Encounter Sequence: {new Date(a.date).toLocaleDateString()}
                      </p>
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                </div>

                {/* expanded patient details */}
                {isExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4 duration-500 pt-4">
                    <div className="p-5 rounded-[20px] bg-slate-50 border border-slate-100">
                      <span className="text-[9px] text-slate-400 font-black uppercase block mb-2 tracking-widest">
                        Patient Email
                      </span>
                      <span className="font-black text-[#0F172A] block truncate">{a.patientId.email}</span>
                    </div>

                    <div className="p-5 rounded-[20px] bg-slate-50 border border-slate-100">
                      <span className="text-[9px] text-slate-400 font-black uppercase block mb-2 tracking-widest">
                        Contact
                      </span>
                      <span className="font-black text-[#0F172A]">{a.patientId.phone || "Offline"}</span>
                    </div>

                    <div className="p-5 rounded-[20px] bg-slate-50 border border-slate-100 col-span-2">
                      <span className="text-[9px] text-slate-400 font-black uppercase block mb-2 tracking-widest">
                        Designated Facility
                      </span>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-black text-[#1E3A8A] uppercase tracking-tight">{a.hospitalId.name}</span>
                        {!a.hospitalLocked && hospitals.length > 1 && (
                          <select
                            className="text-[10px] bg-white border border-slate-200 rounded-xl px-4 py-2 font-black text-[#1E3A8A] uppercase outline-none shadow-sm cursor-pointer"
                            value={a.hospitalId._id}
                            onChange={(e) => changeHospital(a._id, e.target.value)}
                          >
                            {hospitals.map((h) => (
                              <option key={h._id} value={h._id}>
                                {h.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    {showDeclineInput !== a._id && (
                      <div className="p-5 rounded-[20px] bg-indigo-50/50 border border-indigo-100 col-span-2 space-y-2">
                        <Label className="text-[10px] font-black uppercase text-[#1E3A8A] tracking-widest block">
                          Assign Appointment Time (Required to Issue Token 1–8)
                        </Label>
                        <Input
                          type="time"
                          value={appointmentTimeMap[a._id] || ""}
                          onChange={(e) =>
                            setAppointmentTimeMap((prev) => ({
                              ...prev,
                              [a._id]: e.target.value,
                            }))
                          }
                          className="rounded-[14px] h-12 bg-white border-indigo-200 font-bold text-sm text-[#0F172A] max-w-xs"
                          required
                        />
                      </div>
                    )}

                    {showDeclineInput === a._id && (
                      <div className="col-span-2 space-y-3 pt-2">
                        <Label className="text-[10px] font-black uppercase text-rose-500 tracking-widest">
                          Revocation Justification
                        </Label>
                        <Input
                          placeholder="Enter formal reason for protocol termination..."
                          value={declineReason}
                          onChange={(e) => setDeclineReason(e.target.value)}
                          className="rounded-[16px] h-14 bg-slate-50 border-slate-200 font-bold"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* right action buttons */}
              <div className="bg-slate-50/50 p-8 md:w-1/3 flex flex-col justify-center gap-4 border-l border-slate-100">
                {!isExpanded ? (
                  <Button
                    className="w-full rounded-[18px] font-black uppercase text-[10px] tracking-[0.2em] bg-white text-[#1E3A8A] border border-slate-200 hover:bg-slate-50 py-8 shadow-sm transition-all"
                    onClick={() => setExpandedAppointmentId(a._id)}
                  >
                    Open Dossier
                  </Button>
                ) : (
                  <>
                    {showDeclineInput === a._id ? (
                      <>
                        <Button
                          variant="ghost"
                          className="rounded-[18px] font-black uppercase text-[10px] tracking-widest text-slate-400"
                          onClick={() => setShowDeclineInput(null)}
                        >
                          Abort
                        </Button>
                        <Button
                          className="w-full rounded-[18px] bg-rose-500 hover:bg-rose-600 font-black uppercase text-[10px] tracking-widest py-8 text-white shadow-xl shadow-rose-500/20"
                          onClick={() => declineAppointment(a._id)}
                        >
                          Confirm Revoke
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          className="w-full rounded-[18px] font-black uppercase text-[10px] tracking-widest border-slate-200 py-8 text-slate-400 hover:bg-white"
                          onClick={() => setShowDeclineInput(a._id)}
                        >
                          Revoke
                        </Button>
                        <Button
                          className="w-full rounded-[18px] bg-[#1E3A8A] hover:bg-[#2563EB] font-black uppercase text-[10px] tracking-widest py-8 text-white shadow-xl"
                          onClick={() => acceptAppointment(a._id, appointmentTimeMap[a._id])}
                        >
                          Authorize Encounter
                        </Button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
