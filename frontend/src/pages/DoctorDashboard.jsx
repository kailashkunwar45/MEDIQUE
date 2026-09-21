import { Navbar } from "@/components/Navbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { MessageSquare, Trash2 } from "lucide-react";
import { useUnreadCount } from "@/hooks/useUnreadCount";
import { useDoctorDashboard } from "@/hooks/useDoctorDashboard";

// modular dashboard components
import DoctorSidebar from "@/components/doctor/DoctorSidebar";
import PendingRequestsTab from "@/components/doctor/PendingRequestsTab";
import ChatRequestsTab from "@/components/doctor/ChatRequestsTab";
import ActiveEncountersTab from "@/components/doctor/ActiveEncountersTab";
import HistoryArchiveTab from "@/components/doctor/HistoryArchiveTab";
import UnapprovedDoctorView from "@/components/doctor/UnapprovedDoctorView";
import PrescriptionModal from "@/components/PrescriptionModal";
import PrescriptionViewModal from "@/components/PrescriptionViewModal";

// main doctor dashboard page
export default function DoctorDashboard() {
  // get all state, sockets, and handlers from custom hook
  const dash = useDoctorDashboard();
  const { totalUnread } = useUnreadCount(dash.session?.accessToken);

  // show pending approval screen if doctor is unverified
  if (dash.session && dash.session.isApprovedBySuperAdmin === false) {
    return <UnapprovedDoctorView onSignOut={dash.logout} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* top navbar */}
      <Navbar session={dash.session} />

      <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* left sidebar with doctor profile, clinical stats, fee box, and capacity */}
        <DoctorSidebar dash={dash} />

        {/* right main content area with tabs */}
        <div className="lg:col-span-3 space-y-10">
          {/* error alert */}
          {dash.error && (
            <div className="p-6 bg-rose-50 text-rose-600 rounded-[20px] font-black text-[10px] uppercase tracking-widest border border-rose-100 shadow-sm animate-pulse">
              {dash.error}
            </div>
          )}

          {/* info message */}
          {dash.info && (
            <div className="p-6 bg-emerald-50 text-emerald-600 rounded-[20px] font-black text-[10px] uppercase tracking-widest border border-emerald-100 shadow-sm">
              {dash.info}
            </div>
          )}

          {/* tab navigation */}
          <Tabs value={dash.activeTab} onValueChange={dash.handleTabChange} className="space-y-10">
            <TabsList className="bg-white p-1 rounded-[16px] border border-slate-200 shadow-xl flex flex-wrap w-fit gap-1 items-center">
              <TabsTrigger
                value="requests"
                className="rounded-[14px] font-black uppercase text-[10px] tracking-widest px-8 py-3 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white transition-all"
              >
                Requests {dash.pending.length > 0 && `[${dash.pending.length}]`}
              </TabsTrigger>

              <TabsTrigger
                value="chat-requests"
                className="rounded-[14px] font-black uppercase text-[10px] tracking-widest px-8 py-3 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white transition-all relative"
              >
                Chat Requests
                {dash.chatRequests.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[8px] w-5 h-5 flex items-center justify-center rounded-full animate-bounce">
                    {dash.chatRequests.length}
                  </span>
                )}
              </TabsTrigger>

              <TabsTrigger
                value="current"
                className="rounded-[14px] font-black uppercase text-[10px] tracking-widest px-8 py-3 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white transition-all"
              >
                Active Encounters
              </TabsTrigger>

              <TabsTrigger
                value="past"
                className="rounded-[14px] font-black uppercase text-[10px] tracking-widest px-8 py-3 data-[state=active]:bg-[#1E3A8A] data-[state=active]:text-white transition-all"
              >
                Historical Archive
              </TabsTrigger>

              <Link to="/chat">
                <Button
                  variant="ghost"
                  className="rounded-[14px] font-black uppercase text-[10px] tracking-widest px-8 py-3 text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-50 transition-all relative flex items-center gap-2 h-auto"
                >
                  <MessageSquare className="w-4 h-4 text-[#1E3A8A]" /> Secured Chats
                  {totalUnread > 0 && (
                    <span className="bg-rose-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black animate-bounce">
                      {totalUnread}
                    </span>
                  )}
                </Button>
              </Link>
            </TabsList>

            {/* bulk delete selected history button */}
            {dash.selectedHistoryIds.length > 0 && (
              <Button
                variant="destructive"
                className="mt-4 rounded-[14px] px-6 py-6 font-bold transition-all shadow-sm shadow-rose-200"
                onClick={() => dash.deleteHistory()}
                disabled={dash.loading}
              >
                <Trash2 className="w-4 h-4 mr-2" /> Delete Selected ({dash.selectedHistoryIds.length})
              </Button>
            )}

            {/* tab panes */}
            <TabsContent value="requests">
              <PendingRequestsTab dash={dash} />
            </TabsContent>

            <TabsContent value="chat-requests">
              <ChatRequestsTab dash={dash} />
            </TabsContent>

            <TabsContent value="current">
              <ActiveEncountersTab dash={dash} />
            </TabsContent>

            <TabsContent value="past">
              <HistoryArchiveTab dash={dash} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* prescription create/edit modal */}
      {dash.prescriptionModalAppt && (
        <PrescriptionModal
          appointment={dash.prescriptionModalAppt}
          onClose={() => dash.setPrescriptionModalAppt(null)}
          onSaved={() => {
            dash.setInfo("Prescription issued and synchronized with patient records!");
            dash.loadAppointments();
          }}
        />
      )}

      {/* prescription view modal */}
      {dash.viewingPrescription && (
        <PrescriptionViewModal
          prescription={dash.viewingPrescription}
          onClose={() => dash.setViewingPrescription(null)}
        />
      )}
    </div>
  );
}
