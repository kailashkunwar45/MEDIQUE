import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { formatDoctorName } from "@/lib/utils";

// tab to review and approve/reject doctor fee adjustment requests
export default function FeeRequestsTab({
  feeRequests,
  rejectingFeeFor,
  setRejectingFeeFor,
  rejectReason,
  setRejectReason,
  handleFeeApproval,
}) {
  if (feeRequests.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-[28px] border border-dashed border-slate-200">
        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No pending fee adjustment requests.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {feeRequests.map((doc) => (
        <Card key={doc._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black text-xl">
                Rs. {doc.pendingFeeUpdate?.newFee}
              </div>
              <div>
                <h3 className="text-lg font-black text-[#0F172A] uppercase">{formatDoctorName(doc.name)}</h3>
                <p className="text-xs text-slate-500 font-bold uppercase mt-0.5">
                  Current Fee: Rs. {doc.appointmentFee || 0} → Requested:{" "}
                  <span className="text-emerald-600 font-black">Rs. {doc.pendingFeeUpdate?.newFee}</span>
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Specialization: {doc.specialization || "Doctor"} · Email: {doc.email}
                </p>
              </div>
            </div>

            {rejectingFeeFor === doc._id ? (
              <div className="flex flex-col gap-2 w-full md:w-auto">
                <Input
                  placeholder="Enter rejection reason..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="rounded-xl text-xs h-10 border-slate-200"
                />
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-xl text-xs"
                    onClick={() => setRejectingFeeFor(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold"
                    onClick={() => handleFeeApproval(doc._id, "rejected", rejectReason)}
                  >
                    Confirm Decline
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl px-5 py-5 text-xs font-bold uppercase"
                  onClick={() => handleFeeApproval(doc._id, "rejected")}
                >
                  <XCircle className="w-4 h-4 mr-1.5" /> Decline
                </Button>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-6 py-5 text-xs font-black uppercase shadow-md"
                  onClick={() => handleFeeApproval(doc._id, "approved")}
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve Fee
                </Button>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
