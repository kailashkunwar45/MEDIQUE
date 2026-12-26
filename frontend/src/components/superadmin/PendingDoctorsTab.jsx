import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Stethoscope, FileText } from "lucide-react";
import { formatDoctorName } from "@/lib/utils";

// tab to review and approve/reject pending doctor accounts and inspect credentials
export default function PendingDoctorsTab({
  pendingDoctors,
  handleDoctorApproval,
  viewingDoctor,
  setViewingDoctor,
}) {
  if (pendingDoctors.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-[28px] border border-dashed border-slate-200">
        <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No pending specialist authorizations.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {pendingDoctors.map((doc) => (
        <Card key={doc._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xl">
                {doc.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-black text-[#0F172A] uppercase">{formatDoctorName(doc.name)}</h3>
                <p className="text-xs text-[#1E3A8A] font-bold uppercase">{doc.specialization || "General"}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Email: {doc.email} · Phone: {doc.phone || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {doc.certificateUrl && (
                <Button
                  variant="outline"
                  className="rounded-xl px-4 py-5 text-xs font-bold border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                  onClick={() => setViewingDoctor(doc)}
                >
                  <FileText className="w-4 h-4 mr-1.5" /> View Credential
                </Button>
              )}
              <Button
                variant="outline"
                className="border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl px-5 py-5 text-xs font-bold uppercase"
                onClick={() => handleDoctorApproval(doc._id, "rejected")}
              >
                <XCircle className="w-4 h-4 mr-1.5" /> Decline
              </Button>
              <Button
                className="bg-[#1E3A8A] hover:bg-[#2563EB] text-white rounded-xl px-6 py-5 text-xs font-black uppercase shadow-md"
                onClick={() => handleDoctorApproval(doc._id, "approved")}
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Verify Doctor
              </Button>
            </div>
          </div>
        </Card>
      ))}

      {/* modal to view doctor credential */}
      {viewingDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black uppercase">Credentials: {formatDoctorName(viewingDoctor.name)}</h3>
            <div className="max-h-96 overflow-auto border border-slate-200 rounded-2xl p-2 bg-slate-50 flex items-center justify-center">
              <img src={viewingDoctor.certificateUrl} alt="Doctor Certificate" className="max-w-full h-auto rounded-xl" />
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setViewingDoctor(null)} className="rounded-xl font-bold">
                Close Viewer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
