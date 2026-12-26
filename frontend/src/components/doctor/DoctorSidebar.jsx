import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { User, LogOut, Activity, Zap, ShieldCheck } from "lucide-react";
import { formatDoctorName } from "@/lib/utils";

// sidebar showing doctor profile, clinical stats, fee update request, and 24h capacity
export default function DoctorSidebar({ dash }) {
  const { session, confirmed, pending, capacityCount, maxDailyCapacity, capacityPercent } = dash;

  // get doctor initials for avatar
  const initials = session?.name
    ? session.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "DR";

  return (
    <div className="lg:col-span-1 space-y-8">
      {/* doctor profile card */}
      <Card className="rounded-[24px] border border-slate-200 shadow-[0_10px_40px_rgba(15,23,42,0.05)] bg-white overflow-hidden p-6 space-y-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] flex items-center justify-center text-xl font-black text-white shadow-xl shadow-[#1E3A8A]/20 shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-black text-[#0F172A] tracking-tight truncate uppercase">
              {formatDoctorName(session?.name)}
            </h2>
            <div className="mt-1">
              <span className="bg-indigo-50 text-[#1E3A8A] border border-indigo-100 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block truncate max-w-full">
                {session?.specialization || "Doctor"}
              </span>
            </div>
            {session?.email && (
              <p className="text-[10px] text-slate-400 font-bold tracking-tight truncate mt-1">
                {session.email}
              </p>
            )}
          </div>
        </div>

        {/* links and buttons */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="grid grid-cols-2 gap-3">
            <Link to="/profile" className="w-full">
              <Button
                variant="outline"
                className="w-full rounded-[14px] text-[10px] font-black uppercase tracking-widest border-slate-200 hover:bg-slate-50 text-[#0F172A] py-5"
              >
                <User className="w-3.5 h-3.5 mr-1.5 text-[#1E3A8A]" /> Profile
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="w-full rounded-[14px] text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50 hover:text-rose-600 py-5"
              onClick={dash.logout}
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" /> Log Out
            </Button>
          </div>
        </div>
      </Card>

      {/* clinical overview and fee protocol */}
      <Card className="rounded-[24px] border border-slate-200 shadow-[0_10px_40px_rgba(15,23,42,0.05)] bg-white overflow-hidden">
        <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100">
          <CardTitle className="text-[10px] font-black uppercase tracking-widest text-[#1E3A8A]">
            Clinical Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          {/* stats counters */}
          <div className="flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Encounters</p>
              <p className="text-4xl font-black text-[#0F172A] tracking-tighter">{confirmed.length}</p>
            </div>
            <div className="w-12 h-12 rounded-[16px] bg-emerald-50 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Activity className="text-emerald-500 w-6 h-6" />
            </div>
          </div>

          <div className="flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Protocols</p>
              <p className="text-4xl font-black text-[#0F172A] tracking-tighter">{pending.length}</p>
            </div>
            <div className="w-12 h-12 rounded-[16px] bg-amber-50 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Zap className="text-amber-500 w-6 h-6" />
            </div>
          </div>

          {/* fee management */}
          <div className="pt-8 border-t border-slate-50 space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Financial Protocol</p>
            <div className="p-5 rounded-[20px] bg-[#1E3A8A]/5 border border-[#1E3A8A]/10">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-black text-[#1E3A8A] uppercase">Current Fee</span>
                <span className="text-xl font-black text-[#0F172A]">Rs. {session?.appointmentFee || 0}</span>
              </div>

              {session?.pendingFeeUpdate?.status === "pending" ? (
                <div className="space-y-2">
                  <Badge className="w-full justify-center bg-amber-50 text-amber-600 border-amber-100 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest">
                    Update Pending: Rs. {session.pendingFeeUpdate.newFee}
                  </Badge>
                  <p className="text-[8px] text-slate-400 font-bold uppercase text-center italic">
                    Awaiting Super Admin Auth
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <Input
                    type="number"
                    placeholder="New Fee"
                    className="h-10 rounded-xl text-xs font-bold bg-white border-slate-200"
                    value={dash.newFeeRequest}
                    onChange={(e) => dash.setNewFeeRequest(e.target.value)}
                  />
                  <Button
                    className="w-full h-10 rounded-xl bg-[#1E3A8A] text-white font-black text-[9px] uppercase tracking-widest shadow-lg"
                    onClick={dash.requestFeeUpdate}
                    disabled={dash.loading}
                  >
                    Request Update
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* 24-hour capacity cycle */}
          <div className="pt-8 border-t border-slate-50">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">24H Capacity Cycle</p>
              <span className="text-[8px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                Resets 24H
              </span>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest">
                  <span className="text-emerald-600">Daily Slots Used</span>
                  <span className="text-[#0F172A]">{capacityCount} / {maxDailyCapacity} ({capacityPercent}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-[#1E3A8A] h-full transition-all duration-1000" style={{ width: `${capacityPercent}%` }} />
                </div>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider text-right">
                  Daily Limit: 8 Patients/24H
                </p>
              </div>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-[16px] border border-slate-100">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">
                  Elite Tier Specialist
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
