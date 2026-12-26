import { Card, CardTitle, CardContent } from "@/components/ui/card";
import { Building, Stethoscope, ShieldCheck, Zap } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

// metrics cards and analytics charts for super admin
export default function SuperAdminMetrics({ stats }) {
  if (!stats) return null;

  const totalHospitals = stats.totalHospitals ?? stats.hospitals ?? 0;
  const totalDoctors = stats.totalDoctors ?? stats.doctors ?? 0;
  const totalPatients = stats.totalPatients ?? stats.patients ?? 0;
  const totalAppointments = stats.totalAppointments ?? stats.appointments?.total ?? 0;
  const mix = stats.appointments?.mix || {};

  // chart data
  const statusPieData = [
    { name: "Pending Encounters", value: stats.pendingEncounters ?? mix.pending ?? 0, color: "#F59E0B" },
    { name: "Confirmed Encounters", value: stats.confirmedEncounters ?? mix.confirmed ?? 0, color: "#10B981" },
    { name: "Completed Encounters", value: stats.completedEncounters ?? mix.completed ?? 0, color: "#3B82F6" },
    { name: "Cancelled Encounters", value: stats.cancelledEncounters ?? mix.cancelled ?? 0, color: "#EF4444" },
    { name: "Declined Encounters", value: stats.declinedEncounters ?? mix.declined ?? 0, color: "#94A3B8" },
  ].filter((item) => item.value > 0);

  const barData = [
    { name: "Facilities", count: totalHospitals, color: "#1E3A8A" },
    { name: "Specialists", count: totalDoctors, color: "#4F46E5" },
    { name: "Patients", count: totalPatients, color: "#10B981" },
    { name: "Encounters", count: totalAppointments, color: "#F59E0B" },
  ];

  return (
    <div className="space-y-8">
      {/* top metric counters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Medical Facilities</p>
              <p className="text-3xl font-black text-[#0F172A] mt-2">{totalHospitals}</p>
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
              <p className="text-3xl font-black text-[#0F172A] mt-2">{totalDoctors}</p>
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
              <p className="text-3xl font-black text-[#0F172A] mt-2">{totalPatients}</p>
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
              <p className="text-3xl font-black text-[#0F172A] mt-2">{totalAppointments}</p>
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
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                  {barData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
          <CardTitle className="text-xs font-black uppercase text-[#1E3A8A] tracking-widest mb-6">
            Encounter Distribution
          </CardTitle>
          <div className="h-72 w-full">
            {statusPieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs font-bold uppercase tracking-widest text-slate-400">
                No encounter data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="46%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                    dataKey="value"
                    isAnimationActive={false}
                    label={({ value }) => value}
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
