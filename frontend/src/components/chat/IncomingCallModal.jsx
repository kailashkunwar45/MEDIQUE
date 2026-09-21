import { Button } from "@/components/ui/button";
import { Video, PhoneOff } from "lucide-react";

// popup notification modal when receiving an incoming video call
export default function IncomingCallModal({
  incomingCallData,
  setIncomingCallData,
  setActiveVideoCall,
}) {
  if (!incomingCallData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[28px] p-6 max-w-sm w-full shadow-2xl border border-slate-100 text-center space-y-6 animate-in zoom-in-95 duration-200">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
          <Video className="w-10 h-10" />
        </div>

        <div>
          <h3 className="text-xl font-black text-[#0F172A] uppercase tracking-tight">
            Incoming Video Call
          </h3>
          <p className="text-sm font-semibold text-slate-500 mt-1">
            {incomingCallData.callerName} ({incomingCallData.callerRole}) is calling you...
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => setIncomingCallData(null)}
            variant="outline"
            className="border-rose-200 text-rose-600 hover:bg-rose-50 rounded-2xl py-6 font-bold flex items-center justify-center space-x-2"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Decline</span>
          </Button>

          <Button
            onClick={() => {
              setActiveVideoCall({
                appointmentId: incomingCallData.appointmentId,
                targetUserId: incomingCallData.callerId,
                peerName: incomingCallData.callerName,
                peerRole: incomingCallData.callerRole,
                isIncoming: true,
                incomingOffer: incomingCallData.offer,
              });
              setIncomingCallData(null);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl py-6 font-bold flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/30"
          >
            <Video className="w-4 h-4" />
            <span>Accept</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
