import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDoctorName } from "@/lib/utils";

// tab showing all approved specialists with suspension and removal controls
export default function ApprovedDoctorsTab({ approvedDoctors, handleBanDoctor, handleRemoveDoctor }) {
  if (approvedDoctors.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-[28px] border border-dashed border-slate-200">
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No authorized specialists found.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {approvedDoctors.map((doc) => (
        <Card key={doc._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xl">
                {doc.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-black text-[#0F172A] uppercase">{formatDoctorName(doc.name)}</h3>
                  <Badge className="bg-emerald-50 text-emerald-600 border-emerald-200 font-black text-[9px] uppercase">
                    Verified
                  </Badge>
                  {doc.isBanned && (
                    <Badge className="bg-rose-50 text-rose-600 border-rose-200 font-black text-[9px] uppercase">
                      Suspended
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-[#1E3A8A] font-bold uppercase mt-0.5">
                  {doc.specialization || "Doctor"} · Fee: Rs. {doc.appointmentFee || 0}
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Email: {doc.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className={`rounded-xl px-4 py-4 text-xs font-black uppercase ${
                  doc.isBanned ? "border-emerald-200 text-emerald-600" : "border-amber-200 text-amber-600 hover:bg-amber-50"
                }`}
                onClick={() => handleBanDoctor(doc._id, doc.isBanned)}
              >
                {doc.isBanned ? "Lift Ban" : "Suspend"}
              </Button>
              <Button
                variant="outline"
                className="border-rose-200 text-rose-500 hover:bg-rose-50 rounded-xl px-4 py-4 text-xs font-black uppercase"
                onClick={() => handleRemoveDoctor(doc._id)}
              >
                Remove
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
