import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { usePatientDashboard } from "@/hooks/usePatientDashboard";
import PrescriptionViewModal from "@/components/PrescriptionViewModal";

// modular patient dashboard components
import PatientBookingCard from "@/components/patient/PatientBookingCard";
import PatientActiveAppointments from "@/components/patient/PatientActiveAppointments";
import PatientHistoryArchive from "@/components/patient/PatientHistoryArchive";
import PatientPrescriptionsTab from "@/components/patient/PatientPrescriptionsTab";

// main patient portal dashboard
export default function PatientDashboard() {
  const dash = usePatientDashboard();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      {/* top navbar */}
      <Navbar session={dash.session} />

      <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8">
        {/* page alerts */}
        {dash.error && (
          <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
            {dash.error}
          </div>
        )}
        {dash.info && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl text-xs font-bold uppercase tracking-wider">
            {dash.info}
          </div>
        )}

        {/* main grid: left booking form & right appointments/prescriptions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* left column: consultation booking card */}
          <div className="lg:col-span-1">
            <PatientBookingCard
              hospitals={dash.hospitals}
              doctors={dash.doctors}
              filteredDoctors={dash.filteredDoctors}
              selectedHospitalId={dash.selectedHospitalId}
              setSelectedHospitalId={dash.setSelectedHospitalId}
              selectedDoctorId={dash.selectedDoctorId}
              setSelectedDoctorId={dash.setSelectedDoctorId}
              selectedSpecialization={dash.selectedSpecialization}
              handleSpecializationChange={dash.handleSpecializationChange}
              availableSpecializations={dash.availableSpecializations}
              date={dash.date}
              setDate={dash.setDate}
              paymentMethod={dash.paymentMethod}
              setPaymentMethod={dash.setPaymentMethod}
              bookAppointment={dash.bookAppointment}
              loading={dash.loading}
              session={dash.session}
            />
          </div>

          {/* right column: patient command center */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="rounded-[24px] border border-slate-200 shadow-[0_10px_30px_rgba(15,23,42,0.06)] bg-white overflow-hidden">
              {/* header tab switch */}
              <CardHeader className="bg-slate-50 border-b border-slate-100 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-tight text-[#0F172A]">
                    Patient Terminal
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 font-semibold">
                    Live queues, encounters & prescriptions
                  </CardDescription>
                </div>

                <div className="flex items-center gap-1 bg-slate-200/60 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => dash.setCurrentView("active")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                      dash.currentView === "active"
                        ? "bg-[#1E3A8A] text-white shadow-sm"
                        : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => dash.setCurrentView("prescriptions")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                      dash.currentView === "prescriptions"
                        ? "bg-[#1E3A8A] text-white shadow-sm"
                        : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    Prescriptions
                  </button>
                  <button
                    type="button"
                    onClick={() => dash.setCurrentView("history")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                      dash.currentView === "history"
                        ? "bg-[#1E3A8A] text-white shadow-sm"
                        : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    History
                  </button>
                </div>
              </CardHeader>

              {/* body content for active, prescriptions, or history */}
              <CardContent className="p-6 sm:p-8">
                {dash.currentView === "active" && (
                  <PatientActiveAppointments
                    appointments={dash.appointments}
                    queueStatusMap={dash.queueStatusMap}
                    unreadCounts={dash.unreadCounts}
                    cancelAppointment={dash.cancelAppointment}
                    setViewingPrescription={dash.setViewingPrescription}
                  />
                )}

                {dash.currentView === "prescriptions" && (
                  <PatientPrescriptionsTab
                    prescriptions={dash.prescriptions}
                    setViewingPrescription={dash.setViewingPrescription}
                  />
                )}

                {dash.currentView === "history" && (
                  <PatientHistoryArchive
                    appointments={dash.appointments}
                    selectedHistoryIds={dash.selectedHistoryIds}
                    toggleHistorySelection={dash.toggleHistorySelection}
                    deleteHistory={dash.deleteHistory}
                    expandedHistoryId={dash.expandedHistoryId}
                    setExpandedHistoryId={dash.setExpandedHistoryId}
                    setViewingPrescription={dash.setViewingPrescription}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* prescription document viewer modal */}
      {dash.viewingPrescription && (
        <PrescriptionViewModal
          prescription={dash.viewingPrescription}
          onClose={() => dash.setViewingPrescription(null)}
        />
      )}
    </div>
  );
}
