import { Navbar } from "@/components/Navbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

import { useSuperAdminDashboard } from "@/hooks/useSuperAdminDashboard";

// modular super admin components
import SuperAdminMetrics from "@/components/superadmin/SuperAdminMetrics";
import PendingHospitalsTab from "@/components/superadmin/PendingHospitalsTab";
import ApprovedHospitalsTab from "@/components/superadmin/ApprovedHospitalsTab";
import PendingDoctorsTab from "@/components/superadmin/PendingDoctorsTab";
import ApprovedDoctorsTab from "@/components/superadmin/ApprovedDoctorsTab";
import FeeRequestsTab from "@/components/superadmin/FeeRequestsTab";
import AppointmentsTab from "@/components/superadmin/AppointmentsTab";

// main super admin dashboard control terminal
export default function SuperAdminDashboard() {
  const admin = useSuperAdminDashboard();

  if (admin.loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#1E3A8A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-16">
      {/* top navbar */}
      <Navbar session={admin.session} />

      <div className="max-w-7xl mx-auto p-8 space-y-8">
        {/* page title and logout */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase text-[#0F172A] tracking-tight">
              Global Administration Terminal
            </h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              MediQueue Network Authority & Control System
            </p>
          </div>


        </div>

        {/* alerts */}
        {admin.error && (
          <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
            {admin.error}
          </div>
        )}
        {admin.info && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
            {admin.info}
          </div>
        )}

        {/* top overview stats and charts */}
        <SuperAdminMetrics stats={admin.stats} />

        {/* management tabs */}
        <Tabs defaultValue="pending-hospitals" className="space-y-6">
          <TabsList className="bg-white p-1 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap w-fit gap-1">
            <TabsTrigger
              value="pending-hospitals"
              className="rounded-xl text-xs font-bold uppercase px-6 py-2.5 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white"
            >
              Pending Facilities ({admin.pendingHospitals.length})
            </TabsTrigger>
            <TabsTrigger
              value="approved-hospitals"
              className="rounded-xl text-xs font-bold uppercase px-6 py-2.5 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white"
            >
              Active Facilities ({admin.approvedHospitals.length})
            </TabsTrigger>
            <TabsTrigger
              value="pending-doctors"
              className="rounded-xl text-xs font-bold uppercase px-6 py-2.5 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white"
            >
              Pending Doctors ({admin.pendingDoctors.length})
            </TabsTrigger>
            <TabsTrigger
              value="approved-doctors"
              className="rounded-xl text-xs font-bold uppercase px-6 py-2.5 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white"
            >
              Active Doctors ({admin.approvedDoctors.length})
            </TabsTrigger>
            <TabsTrigger
              value="fee-requests"
              className="rounded-xl text-xs font-bold uppercase px-6 py-2.5 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white"
            >
              Fee Requests ({admin.feeRequests.length})
            </TabsTrigger>
            <TabsTrigger
              value="appointments"
              className="rounded-xl text-xs font-bold uppercase px-6 py-2.5 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white"
            >
              Appointments ({admin.appointments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending-hospitals">
            <PendingHospitalsTab
              pendingHospitals={admin.pendingHospitals}
              handleHospitalApproval={admin.handleHospitalApproval}
            />
          </TabsContent>

          <TabsContent value="approved-hospitals">
            <ApprovedHospitalsTab
              approvedHospitals={admin.approvedHospitals}
              handleBanHospital={admin.handleBanHospital}
              handleRemoveHospital={admin.handleRemoveHospital}
            />
          </TabsContent>

          <TabsContent value="pending-doctors">
            <PendingDoctorsTab
              pendingDoctors={admin.pendingDoctors}
              handleDoctorApproval={admin.handleDoctorApproval}
              viewingDoctor={admin.viewingDoctor}
              setViewingDoctor={admin.setViewingDoctor}
            />
          </TabsContent>

          <TabsContent value="approved-doctors">
            <ApprovedDoctorsTab
              approvedDoctors={admin.approvedDoctors}
              handleBanDoctor={admin.handleBanDoctor}
              handleRemoveDoctor={admin.handleRemoveDoctor}
            />
          </TabsContent>

          <TabsContent value="fee-requests">
            <FeeRequestsTab
              feeRequests={admin.feeRequests}
              rejectingFeeFor={admin.rejectingFeeFor}
              setRejectingFeeFor={admin.setRejectingFeeFor}
              rejectReason={admin.rejectReason}
              setRejectReason={admin.setRejectReason}
              handleFeeApproval={admin.handleFeeApproval}
            />
          </TabsContent>

          <TabsContent value="appointments">
            <AppointmentsTab
              appointments={admin.appointments}
              cancellingApptId={admin.cancellingApptId}
              setCancellingApptId={admin.setCancellingApptId}
              cancelApptReason={admin.cancelApptReason}
              setCancelApptReason={admin.setCancelApptReason}
              handleCancelAppointment={admin.handleCancelAppointment}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
