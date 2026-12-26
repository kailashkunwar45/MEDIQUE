import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  FileText, 
  Save, 
  Printer, 
  Activity, 
  Calendar,
  CheckCircle,
  Stethoscope,
  Pill,
  ClipboardList
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PrescriptionModal({ appointment, onClose, onSaved }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Prescription Form Fields
  const [diagnosis, setDiagnosis] = useState('');
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [vitals, setVitals] = useState({
    bp: '',
    pulse: '',
    temp: '',
    weight: '',
    spo2: '',
  });
  const [medicines, setMedicines] = useState([
    { name: '', dosage: '', frequency: '1-0-1 (After Food)', duration: '5 Days', instructions: 'Take with warm water' }
  ]);
  const [labTests, setLabTests] = useState(['']);
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  // Fetch existing prescription if available
  useEffect(() => {
    if (!appointment?._id) return;
    setLoading(true);
    fetch(`/api/prescriptions/appointment/${appointment._id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data) {
          setDiagnosis(data.diagnosis || '');
          setChiefComplaints(data.chiefComplaints || '');
          if (data.vitals) setVitals({ ...vitals, ...data.vitals });
          if (Array.isArray(data.medicines) && data.medicines.length > 0) {
            setMedicines(data.medicines);
          }
          if (Array.isArray(data.labTests) && data.labTests.length > 0) {
            setLabTests(data.labTests);
          }
          setAdvice(data.advice || '');
          if (data.followUpDate) {
            setFollowUpDate(new Date(data.followUpDate).toISOString().split('T')[0]);
          }
        }
      })
      .catch((err) => console.error('Error fetching prescription:', err))
      .finally(() => setLoading(false));
  }, [appointment]);

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      { name: '', dosage: '', frequency: '1-0-1 (After Food)', duration: '5 Days', instructions: '' }
    ]);
  };

  const handleRemoveMedicine = (index) => {
    if (medicines.length <= 1) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleAddLabTest = () => {
    setLabTests([...labTests, '']);
  };

  const handleRemoveLabTest = (index) => {
    setLabTests(labTests.filter((_, i) => i !== index));
  };

  const handleLabTestChange = (index, value) => {
    const updated = [...labTests];
    updated[index] = value;
    setLabTests(updated);
  };

  const handleSave = async () => {
    if (!diagnosis.trim()) {
      setError('Please provide a clinical diagnosis.');
      return;
    }

    const validMeds = medicines.filter((m) => m.name.trim() !== '');
    if (validMeds.length === 0) {
      setError('Please add at least one medication.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          appointmentId: appointment._id,
          diagnosis,
          chiefComplaints,
          vitals,
          medicines: validMeds,
          labTests: labTests.filter((t) => t.trim() !== ''),
          advice,
          followUpDate: followUpDate || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save prescription');
      }

      setSuccess('Prescription generated and saved successfully!');
      if (onSaved) onSaved(data.prescription);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0F172A] border border-white/10 rounded-[32px] shadow-2xl overflow-hidden my-8 text-white">
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Clinical E-Prescription</h2>
              <p className="text-xs text-slate-400">
                Patient: <span className="text-white font-semibold">{appointment?.patientId?.name || 'Patient'}</span> • Token #{appointment?.tokenNumber || '1'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8 space-y-8 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>{success}</span>
            </div>
          )}

          {/* Vitals Row */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Patient Vitals</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">BP (mmHg)</label>
                <input
                  type="text"
                  placeholder="120/80"
                  value={vitals.bp}
                  onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                  className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Pulse (bpm)</label>
                <input
                  type="text"
                  placeholder="76"
                  value={vitals.pulse}
                  onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                  className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Temp (°F)</label>
                <input
                  type="text"
                  placeholder="98.6"
                  value={vitals.temp}
                  onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                  className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">SpO2 (%)</label>
                <input
                  type="text"
                  placeholder="99"
                  value={vitals.spo2}
                  onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
                  className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Weight (kg)</label>
                <input
                  type="text"
                  placeholder="68"
                  value={vitals.weight}
                  onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                  className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Diagnosis & Complaints */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 block">
                Primary Diagnosis *
              </label>
              <input
                type="text"
                placeholder="e.g., Acute Upper Respiratory Tract Infection"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 block">
                Chief Complaints / Symptoms
              </label>
              <input
                type="text"
                placeholder="e.g., Fever for 3 days, dry cough, throat irritation"
                value={chiefComplaints}
                onChange={(e) => setChiefComplaints(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Rx Medications */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                <Pill className="w-4 h-4 text-blue-400" />
                <span>Rx Medications & Dosage</span>
              </h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddMedicine}
                className="h-8 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs text-blue-400"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Drug
              </Button>
            </div>

            <div className="space-y-3">
              {medicines.map((med, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-4">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Medicine Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Tab. Paracetamol"
                      value={med.name}
                      onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                      className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Dosage</label>
                    <input
                      type="text"
                      placeholder="650mg"
                      value={med.dosage}
                      onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                      className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Frequency</label>
                    <select
                      value={med.frequency}
                      onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                      className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="1-0-1 (After Food)">1-0-1 (After Food)</option>
                      <option value="1-1-1 (After Food)">1-1-1 (After Food)</option>
                      <option value="1-0-0 (Before Breakfast)">1-0-0 (Before Breakfast)</option>
                      <option value="0-0-1 (Bedtime)">0-0-1 (Bedtime)</option>
                      <option value="SOS / As Needed">SOS / As Needed/Emergency</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Duration</label>
                    <input
                      type="text"
                      placeholder="5 Days"
                      value={med.duration}
                      onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                      className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end pt-4">
                    <button
                      type="button"
                      onClick={() => handleRemoveMedicine(idx)}
                      disabled={medicines.length <= 1}
                      className="text-slate-500 hover:text-red-400 p-1.5 transition-colors disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lab Tests & Diagnostic Requisitions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                <ClipboardList className="w-4 h-4 text-purple-400" />
                <span>Diagnostic Lab Investigations (Optional)</span>
              </h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddLabTest}
                className="h-8 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs text-purple-400"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Test
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {labTests.map((test, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="e.g., Complete Blood Count (CBC)"
                    value={test}
                    onChange={(e) => handleLabTestChange(idx, e.target.value)}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLabTest(idx)}
                    className="text-slate-500 hover:text-red-400 p-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Clinical Advice & Follow-Up Date */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 block">
                Doctor's Advice / Diet Instructions
              </label>
              <textarea
                rows={2}
                placeholder="e.g., Drink plenty of fluids, avoid cold beverages, complete the antibiotic course."
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 block flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                <span>Next Follow-Up Date</span>
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-8 py-5 border-t border-white/10 bg-white/[0.02]">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="rounded-xl text-slate-400 hover:text-white"
          >
            Cancel
          </Button>

          <div className="flex items-center space-x-3">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2.5 rounded-2xl shadow-xl flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save & Issue Prescription'}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
