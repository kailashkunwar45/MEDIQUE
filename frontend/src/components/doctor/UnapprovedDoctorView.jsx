import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stethoscope } from "lucide-react";

// shows this screen when the doctor is not approved yet by super admin
export default function UnapprovedDoctorView({ onSignOut }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-slate-900">
      <Card className="max-w-md w-full rounded-[32px] border-none shadow-[0_20px_60px_rgba(15,23,42,0.1)] bg-white p-12 text-center space-y-8 animate-in fade-in zoom-in duration-500">
        {/* icon container */}
        <div className="w-24 h-24 bg-[#1E3A8A]/5 border border-[#1E3A8A]/10 rounded-[24px] flex items-center justify-center mx-auto shadow-inner">
          <Stethoscope className="text-[#1E3A8A] w-12 h-12" />
        </div>

        {/* heading and info text */}
        <div className="space-y-3">
          <h1 className="text-3xl font-black tracking-tight text-[#0F172A] uppercase">
            Credential Review
          </h1>
          <p className="text-slate-500 font-bold leading-relaxed">
            Your specialist profile is currently under verification by the global medical board.
          </p>
        </div>

        {/* message */}
        <div className="p-6 bg-slate-50 rounded-[20px] border border-slate-100 text-[10px] font-black uppercase tracking-widest text-[#1E3A8A] italic">
          "Once authorized, you will gain access to your high-precision surgical and diagnostic terminal."
        </div>

        {/* sign out button */}
        <Button
          variant="outline"
          className="w-full rounded-[16px] border-slate-200 hover:bg-slate-50 text-slate-900 font-black py-8 uppercase tracking-widest text-[10px]"
          onClick={onSignOut}
        >
          Secure Sign Out
        </Button>
      </Card>
    </div>
  );
}
