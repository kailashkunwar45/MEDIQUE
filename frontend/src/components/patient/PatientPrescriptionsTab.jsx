import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";
import { formatDoctorName } from "@/lib/utils";

// tab showing all medical prescriptions issued to the patient
export default function PatientPrescriptionsTab({ prescriptions, setViewingPrescription }) {
  if (prescriptions.length === 0) {
    return (
      <div className="text-center py-24 bg-slate-50/50 rounded-[28px] border border-dashed border-slate-200">
        <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-widest">
          No digital prescriptions on record.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {prescriptions.map((rx) => (
        <Card key={rx._id} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#0F172A] uppercase">
                  Rx #{rx._id.slice(-6).toUpperCase()}
                </h3>
                <p className="text-xs text-slate-400 font-semibold">
                  Prescribed by{" "}
                  <Link
                    to={`/doctors?id=${rx.doctorId?._id || rx.doctorId}`}
                    className="text-[#1E3A8A] hover:underline font-bold"
                  >
                    {formatDoctorName(rx.doctorId?.name)}
                  </Link>{" "}
                  · {new Date(rx.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold px-4 py-2"
              onClick={() => setViewingPrescription(rx)}
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" /> View & Print Rx
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
