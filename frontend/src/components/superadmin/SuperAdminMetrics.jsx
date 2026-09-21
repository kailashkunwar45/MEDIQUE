import { Card, CardTitle, CardContent } from "@/components/ui/card";
import { Building, Stethoscope, ShieldCheck, Zap } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

// metrics cards and analytics charts for super admin
export default function SuperAdminMetrics({ stats }) {
  if (!stats) return null;

  // chart data
  const statusPieData = [
    { name: "Pending Encounters", value: stats.pendingEncounters || 0, color: "#F59E0B" },
    { name: "Confirmed Encounters", value: stats.confirmedEncounters || 0, color: "#10B981" },
    { name: "Completed Encounters", value: stats.completedEncounters || 0, color: "#3B82F6" },
  ];

  const barData = [
    { name: "Facilities", count: stats.totalHospitals || 0 },
    { name: "Specialists", count: stats.totalDoctors || 0 },
    { name: "Patients", count: stats.totalPatients || 0 },
    { name: "Encounters", count: stats.totalAppointments || 0 },
  ];

  return (
    <div className="space-y-8">
      {/* top metric counters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Medical Facilities</p>
              <p className="text-3xl font-black text-[#0F172A] mt-2">{stats.totalHospitals || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Building className="text-[#1E3A8A] w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Specialists</p>
              <p className="text-3xl font-black text-[#0F172A] mt-2">{stats.totalDoctors || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
              <Stethoscope className="text-indigo-600 w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Patients</p>
              <p className="text-3xl font-black text-[#0F172A] mt-2">{stats.totalPatients || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
              <ShieldCheck className="text-emerald-600 w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Encounters</p>
              <p className="text-3xl font-black text-[#0F172A] mt-2">{stats.totalAppointments || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center">
              <Zap className="text-amber-600 w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
          <CardTitle className="text-xs font-black uppercase text-[#1E3A8A] tracking-widest mb-6">
            Global Activity Breakdown
          </CardTitle>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1E3A8A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
          <CardTitle className="text-xs font-black uppercase text-[#1E3A8A] tracking-widest mb-6">
            Encounter Distribution
          </CardTitle>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
