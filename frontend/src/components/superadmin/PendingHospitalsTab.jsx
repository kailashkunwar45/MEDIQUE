import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, CheckCircle2, XCircle } from "lucide-react";

// tab to review and approve/reject pending hospital registrations
export default function PendingHospitalsTab({ pendingHospitals, handleHospitalApproval }) {
  if (pendingHospitals.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-[28px] border border-dashed border-slate-200">
        <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No pending facility applications.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {pendingHospitals.map((h) => (
        <Card key={h._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center font-black text-xl text-[#1E3A8A]">
                {h.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-black text-[#0F172A] uppercase">{h.name}</h3>
                <p className="text-xs text-slate-500 font-semibold">{h.address}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Contact: {h.contactEmail} · {h.contactPhone || "No Phone"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                className="border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl px-5 py-5 text-xs font-bold uppercase"
                onClick={() => handleHospitalApproval(h._id, "rejected")}
              >
                <XCircle className="w-4 h-4 mr-1.5" /> Decline
              </Button>
              <Button
                className="bg-[#1E3A8A] hover:bg-[#2563EB] text-white rounded-xl px-6 py-5 text-xs font-black uppercase shadow-md"
                onClick={() => handleHospitalApproval(h._id, "approved")}
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve Facility
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
