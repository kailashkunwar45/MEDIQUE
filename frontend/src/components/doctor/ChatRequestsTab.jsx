import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

// tab showing chat reconnection requests from patients
export default function ChatRequestsTab({ dash }) {
  const { chatRequests, respondToChatRequest, loading } = dash;

  // show empty state if there are no pending chat requests
  if (chatRequests.length === 0) {
    return (
      <div className="text-center py-32 bg-white rounded-[32px] border border-dashed border-slate-200 shadow-sm">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageSquare className="text-slate-300 w-10 h-10" />
        </div>
        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">
          No pending chat requests.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {chatRequests.map((req) => (
        <Card
          key={req._id}
          className="rounded-[24px] border-none shadow-[0_15px_40px_rgba(15,23,42,0.06)] bg-white overflow-hidden transition-all hover:scale-[1.01]"
        >
          <div className="flex flex-col md:flex-row items-center justify-between p-8 gap-6">
            {/* patient info */}
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-[20px] bg-indigo-50 flex items-center justify-center text-3xl font-black text-indigo-500 border border-indigo-100 shadow-inner">
                {req.patientId.name[0]}
              </div>
              <div>
                <h3 className="text-xl font-black text-[#0F172A] tracking-tighter uppercase">
                  {req.patientId.name}
                </h3>
                <div className="flex flex-col mt-1 space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {req.patientId.email} · {req.patientId.phone || "No Phone"}
                  </p>
                  <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500">
                    Wants to reconnect
                  </span>
                </div>
              </div>
            </div>

            {/* accept/decline buttons */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="rounded-[14px] border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-500 font-black uppercase text-[10px] tracking-widest px-6 py-6"
                onClick={() => respondToChatRequest(req._id, "decline")}
                disabled={loading}
              >
                Decline
              </Button>
              <Button
                className="rounded-[14px] bg-[#1E3A8A] hover:bg-[#2563EB] text-white font-black uppercase text-[10px] tracking-widest px-8 py-6 shadow-xl"
                onClick={() => respondToChatRequest(req._id, "approve")}
                disabled={loading}
              >
                Accept
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
