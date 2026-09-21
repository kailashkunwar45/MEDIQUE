import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// tab showing all approved active hospitals with ban/delete controls
export default function ApprovedHospitalsTab({ approvedHospitals, handleBanHospital, handleRemoveHospital }) {
  if (approvedHospitals.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-[28px] border border-dashed border-slate-200">
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No authorized facilities found.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {approvedHospitals.map((h) => (
        <Card key={h._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xl">
                {h.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-black text-[#0F172A] uppercase">{h.name}</h3>
                  <Badge className="bg-emerald-50 text-emerald-600 border-emerald-200 font-black text-[9px] uppercase">
                    Authorized
                  </Badge>
                  {h.isBanned && (
                    <Badge className="bg-rose-50 text-rose-600 border-rose-200 font-black text-[9px] uppercase">
                      Suspended
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">{h.address}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Tier: {h.subscriptionTier || "Standard"} · Contact: {h.contactEmail}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className={`rounded-xl px-4 py-4 text-xs font-black uppercase ${
                  h.isBanned ? "border-emerald-200 text-emerald-600" : "border-amber-200 text-amber-600 hover:bg-amber-50"
                }`}
                onClick={() => handleBanHospital(h._id, h.isBanned)}
              >
                {h.isBanned ? "Lift Ban" : "Suspend"}
              </Button>
              <Button
                variant="outline"
                className="border-rose-200 text-rose-500 hover:bg-rose-50 rounded-xl px-4 py-4 text-xs font-black uppercase"
                onClick={() => handleRemoveHospital(h._id)}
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
