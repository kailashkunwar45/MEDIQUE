import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { formatDoctorName } from '@/lib/utils';
import {
  X,
  Printer,
  Download,
  Building2,
  Stethoscope,
  Calendar,
  User,
  Activity,
  Pill,
  ClipboardList,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PrescriptionViewModal({ prescription, onClose }) {
  const printRef = useRef(null);

  if (!prescription) return null;

  const handlePrint = () => {
    window.print();
  };

  const patient = prescription.patientId;
  const doctor = prescription.doctorId;
  const hospital = prescription.hospitalId;
  const vitals = prescription.vitals || {};
  const medicines = prescription.medicines || [];
  const labTests = prescription.labTests || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-3xl bg-white text-slate-900 rounded-[32px] shadow-2xl overflow-hidden my-8 border border-slate-200 print:border-none print:shadow-none print:my-0 print:rounded-none">

        {/* Modal Controls (Hidden in Print) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 print:hidden">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Verified Medical Prescription</span>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </Button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Prescription Body */}
        <div ref={printRef} className="p-8 sm:p-10 space-y-6 text-slate-800 font-sans">

          {/* Header Section */}
          <div className="flex items-start justify-between border-b-2 border-blue-600 pb-6">
            <div className="space-y-1">
              <h1 className="text-2xl font-black tracking-tight text-blue-900 uppercase">
                {hospital?.name || 'MediQueue Healthcare Facility'}
              </h1>
              <p className="text-xs text-slate-500 max-w-sm">
                {hospital?.address || 'Medical Enclave, Central Wing'}
              </p>
              <p className="text-[11px] text-slate-500 font-mono">
                Phone: {hospital?.contactPhone || '+977-01-445566'} • Email: {hospital?.contactEmail || 'care@mediqueue.org'}
              </p>
            </div>

            <div className="text-right space-y-1">
              <div className="text-lg font-black text-slate-900">
                {doctor?._id ? (
                  <Link
                    to={`/doctors?id=${doctor._id}`}
                    onClick={onClose}
                    className="hover:text-blue-700 hover:underline print:no-underline"
                  >
                    {formatDoctorName(doctor?.name)}
                  </Link>
                ) : doctor?.name ? (
                  formatDoctorName(doctor.name)
                ) : (
                  'Doctor Signature'
                )}
              </div>
              <p className="text-xs font-semibold text-blue-700">{doctor?.specialization || 'Consulting Physician'}</p>
              {doctor?.licenseNumber && (
                <p className="text-[10px] text-slate-400 font-mono">NMC / Reg No: {doctor.licenseNumber}</p>
              )}
            </div>
          </div>

          {/* Patient Meta Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Patient Name</span>
              <span className="font-bold text-slate-900">{patient?.name || 'Walk-in Patient'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Age / Gender</span>
              <span className="font-bold text-slate-900">{patient?.age ? `${patient.age} Y` : 'Adult'} • {patient?.gender || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Prescription Date</span>
              <span className="font-bold text-slate-900 font-mono">
                {new Date(prescription.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Rx ID</span>
              <span className="font-mono font-bold text-slate-700">#{prescription._id.slice(-6).toUpperCase()}</span>
            </div>
          </div>

          {/* Vitals Summary Bar */}
          {(vitals.bp || vitals.pulse || vitals.temp || vitals.spo2 || vitals.weight) && (
            <div className="flex items-center space-x-6 px-4 py-2 rounded-xl bg-blue-50/50 border border-blue-100 text-xs">
              <span className="font-bold text-blue-900 flex items-center">
                <Activity className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                Vitals:
              </span>
              {vitals.bp && <span>BP: <strong className="text-slate-900">{vitals.bp}</strong></span>}
              {vitals.pulse && <span>Pulse: <strong className="text-slate-900">{vitals.pulse} bpm</strong></span>}
              {vitals.temp && <span>Temp: <strong className="text-slate-900">{vitals.temp} °F</strong></span>}
              {vitals.spo2 && <span>SpO2: <strong className="text-slate-900">{vitals.spo2}%</strong></span>}
              {vitals.weight && <span>Weight: <strong className="text-slate-900">{vitals.weight} kg</strong></span>}
            </div>
          )}

          {/* Clinical Diagnosis */}
          <div className="space-y-1">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Diagnosis</h3>
            <p className="text-sm font-bold text-slate-900 bg-slate-50 p-3 rounded-xl border border-slate-200">
              {prescription.diagnosis}
            </p>
            {prescription.chiefComplaints && (
              <p className="text-xs text-slate-600 italic px-1 pt-1">
                Complaints: {prescription.chiefComplaints}
              </p>
            )}
          </div>

          {/* Rx Medications Table */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center space-x-2 text-blue-900 font-black text-lg">
              <span className="text-2xl font-serif italic text-blue-700">℞</span>
              <span>Prescribed Medications</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Medicine Name</th>
                    <th className="p-3">Dosage</th>
                    <th className="p-3">Frequency / Timing</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {medicines.map((m, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3 font-bold text-slate-400">{idx + 1}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {m.name}
                        {m.instructions && (
                          <span className="block text-[11px] font-normal text-slate-500">{m.instructions}</span>
                        )}
                      </td>
                      <td className="p-3 font-semibold text-slate-700">{m.dosage}</td>
                      <td className="p-3 font-semibold text-blue-800">{m.frequency}</td>
                      <td className="p-3 font-semibold text-slate-700">{m.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Diagnostic Lab Tests if any */}
          {labTests.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center">
                <ClipboardList className="w-3.5 h-3.5 mr-1.5 text-purple-600" />
                Diagnostic Investigations / Labs
              </h3>
              <div className="flex flex-wrap gap-2">
                {labTests.map((t, idx) => (
                  <span key={idx} className="px-3 py-1 bg-purple-50 text-purple-900 border border-purple-200 rounded-lg text-xs font-medium">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* General Advice */}
          {prescription.advice && (
            <div className="space-y-1 pt-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Diet & Lifestyle Advice</h3>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                {prescription.advice}
              </p>
            </div>
          )}

          {/* Footer & Signature */}
          <div className="pt-8 border-t border-slate-200 flex items-end justify-between">
            <div>
              {prescription.followUpDate && (
                <div className="text-xs font-semibold text-blue-900 bg-blue-50 px-3 py-2 rounded-xl border border-blue-200">
                  📅 Follow-up Visit: <strong className="font-bold">{new Date(prescription.followUpDate).toLocaleDateString()}</strong>
                </div>
              )}
              <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 mt-2 font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Digitally Authenticated via MediQueue EMR</span>
              </div>
            </div>

            <div className="text-center space-y-1">
              <div className="w-36 h-12 border-b-2 border-slate-800 flex items-center justify-center text-xs font-serif italic text-slate-700">
                {doctor?.name || 'Dr. Signature'}
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
