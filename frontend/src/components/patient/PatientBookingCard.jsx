import { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Search, X, Lock } from "lucide-react";
import { getNepalToday, formatDoctorName } from "@/lib/utils";

// Extract unique hospital ID strings linked to a doctor
function getDoctorHospitalIds(doctor) {
  if (!doctor) return [];
  const ids = new Set();
  if (doctor.hospitalId) {
    ids.add(String(doctor.hospitalId._id || doctor.hospitalId));
  }
  if (Array.isArray(doctor.hospitalIds)) {
    doctor.hospitalIds.forEach((h) => {
      if (h) ids.add(String(h._id || h));
    });
  }
  return Array.from(ids);
}

// Check if a doctor works at a given hospital ID
function doctorWorksAtHospital(doctor, hospitalId) {
  if (!hospitalId) return true;
  return getDoctorHospitalIds(doctor).includes(String(hospitalId));
}

// Sort prefix matches first, then substring matches
function filterAndSortByQuery(items, query, getSearchText, getPrimaryLabel) {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items
    .filter((item) => getSearchText(item).toLowerCase().includes(q))
    .sort((a, b) => {
      const aLabel = getPrimaryLabel(a).toLowerCase();
      const bLabel = getPrimaryLabel(b).toLowerCase();
      const aStarts = aLabel.startsWith(q) ? 0 : 1;
      const bStarts = bLabel.startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return aLabel.localeCompare(bLabel);
    });
}

// booking form card on the left side of the patient dashboard
export default function PatientBookingCard({
  hospitals,
  doctors,
  selectedHospitalId,
  setSelectedHospitalId,
  selectedDoctorId,
  setSelectedDoctorId,
  selectedSpecialization,
  handleSpecializationChange,
  availableSpecializations,
  date,
  setDate,
  paymentMethod,
  setPaymentMethod,
  bookAppointment,
  loading,
  session,
}) {
  const [hospitalSearch, setHospitalSearch] = useState("");
  const [doctorSearch, setDoctorSearch] = useState("");
  const [showHospitalList, setShowHospitalList] = useState(false);
  const [showDoctorList, setShowDoctorList] = useState(false);

  const hospitalBoxRef = useRef(null);
  const doctorBoxRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (hospitalBoxRef.current && !hospitalBoxRef.current.contains(e.target)) {
        setShowHospitalList(false);
      }
      if (doctorBoxRef.current && !doctorBoxRef.current.contains(e.target)) {
        setShowDoctorList(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => String(d._id) === String(selectedDoctorId)) || null,
    [doctors, selectedDoctorId]
  );

  const selectedHospital = useMemo(
    () => hospitals.find((h) => String(h._id) === String(selectedHospitalId)) || null,
    [hospitals, selectedHospitalId]
  );

  // Hospital is locked when a doctor is selected and belongs to a known hospital
  const selectedDoctorHospitalIds = useMemo(
    () => getDoctorHospitalIds(selectedDoctor),
    [selectedDoctor]
  );
  const isHospitalLocked = Boolean(selectedDoctor && selectedDoctorHospitalIds.length > 0 && selectedHospitalId);

  // Doctors matching specialization
  const specDoctors = useMemo(() => {
    if (!selectedSpecialization) return doctors;
    const spec = selectedSpecialization.toLowerCase();
    return doctors.filter((d) => (d.specialization || "").toLowerCase() === spec);
  }, [doctors, selectedSpecialization]);

  // Hospitals available given specialization (and locked to doctor's hospital if doctor selected)
  const availableHospitals = useMemo(() => {
    if (selectedDoctor && selectedDoctorHospitalIds.length > 0) {
      return hospitals.filter((h) => selectedDoctorHospitalIds.includes(String(h._id)));
    }
    if (!selectedSpecialization) return hospitals;
    const hospIdsWithSpec = new Set();
    specDoctors.forEach((d) => {
      getDoctorHospitalIds(d).forEach((id) => hospIdsWithSpec.add(id));
    });
    return hospitals.filter((h) => hospIdsWithSpec.has(String(h._id)));
  }, [hospitals, selectedDoctor, selectedDoctorHospitalIds, selectedSpecialization, specDoctors]);

  // Doctors available given specialization AND selected hospital
  const availableDoctors = useMemo(() => {
    if (!selectedHospitalId) return specDoctors;
    return specDoctors.filter((d) => doctorWorksAtHospital(d, selectedHospitalId));
  }, [specDoctors, selectedHospitalId]);

  // Search-filtered dropdown results (prefix matches first, then contains)
  const displayedHospitals = useMemo(
    () =>
      filterAndSortByQuery(
        availableHospitals,
        hospitalSearch,
        (h) => `${h.name || ""} ${h.address || ""}`,
        (h) => h.name || ""
      ),
    [availableHospitals, hospitalSearch]
  );

  const displayedDoctors = useMemo(
    () =>
      filterAndSortByQuery(
        availableDoctors,
        doctorSearch,
        (d) => `${d.name || ""} ${d.specialization || ""}`,
        (d) => (d.name || "").replace(/^dr\.?\s+/i, "")
      ),
    [availableDoctors, doctorSearch]
  );

  const handleSelectHospital = (hospital) => {
    setSelectedHospitalId(hospital._id);
    setHospitalSearch("");
    setShowHospitalList(false);
    // Clear selected doctor if they don't work in the newly selected hospital
    if (selectedDoctor && !doctorWorksAtHospital(selectedDoctor, hospital._id)) {
      setSelectedDoctorId("");
      setDoctorSearch("");
    }
  };

  const handleClearHospital = () => {
    if (isHospitalLocked) return;
    setSelectedHospitalId("");
    setHospitalSearch("");
    setShowHospitalList(true);
  };

  const handleSelectDoctor = (doctor) => {
    setSelectedDoctorId(doctor._id);
    setDoctorSearch("");
    setShowDoctorList(false);

    // Automatically select and lock the doctor's working hospital
    const docHospitalIds = getDoctorHospitalIds(doctor);
    if (docHospitalIds.length > 0) {
      const matchedHospital =
        hospitals.find((h) => String(h._id) === docHospitalIds[0]) ||
        hospitals.find((h) => docHospitalIds.includes(String(h._id)));
      if (matchedHospital) {
        setSelectedHospitalId(matchedHospital._id);
        setHospitalSearch("");
        setShowHospitalList(false);
      }
    }
  };

  const handleClearDoctor = () => {
    setSelectedDoctorId("");
    setDoctorSearch("");
    setShowDoctorList(false);
  };

  const handleSpecSelect = (e) => {
    const newSpec = e.target.value;
    handleSpecializationChange(e);

    if (!newSpec) return;

    const matchingDocs = doctors.filter(
      (d) => (d.specialization || "").toLowerCase() === newSpec.toLowerCase()
    );
    const matchingHospIds = new Set();
    matchingDocs.forEach((d) => {
      getDoctorHospitalIds(d).forEach((id) => matchingHospIds.add(id));
    });

    if (selectedDoctor && (selectedDoctor.specialization || "").toLowerCase() !== newSpec.toLowerCase()) {
      setSelectedDoctorId("");
      setDoctorSearch("");
    }
    if (selectedHospitalId && !matchingHospIds.has(String(selectedHospitalId))) {
      setSelectedHospitalId("");
      setHospitalSearch("");
    }
  };

  const handleResetAll = () => {
    setSelectedHospitalId("");
    setSelectedDoctorId("");
    setHospitalSearch("");
    setDoctorSearch("");
    setShowHospitalList(false);
    setShowDoctorList(false);
    handleSpecializationChange({ target: { value: "" } });
  };

  return (
    <Card className="rounded-[24px] border border-slate-200 shadow-[0_10px_30px_rgba(15,23,42,0.06)] bg-white overflow-visible">
      <CardHeader className="bg-slate-50 border-b border-slate-100 p-6 sm:p-8 rounded-t-[24px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#1E3A8A] flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight text-[#0F172A]">
                Book Consultation
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 font-semibold">
                Select facility, specialist & settlement
              </CardDescription>
            </div>
          </div>
          {(selectedHospitalId || selectedDoctorId || selectedSpecialization) && (
            <button
              type="button"
              onClick={handleResetAll}
              className="text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-rose-500 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 space-y-6">
        {/* specialization filter */}
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
            Specialization
          </Label>
          <select
            value={selectedSpecialization}
            onChange={handleSpecSelect}
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 font-bold text-xs text-[#0F172A] outline-none"
          >
            <option value="">All Specializations</option>
            {availableSpecializations.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>

        {/* hospital live search dropdown */}
        <div className="space-y-2 relative" ref={hospitalBoxRef}>
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
              Medical Facility ({displayedHospitals.length})
            </Label>
            {isHospitalLocked && (
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                <Lock className="w-2.5 h-2.5" /> Locked to Doctor
              </span>
            )}
          </div>

          {selectedHospital ? (
            <div
              className={`w-full min-h-12 px-4 py-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                isHospitalLocked
                  ? "border-amber-200 bg-amber-50/50"
                  : "border-[#1E3A8A]/30 bg-indigo-50/40"
              }`}
            >
              <div className="min-w-0">
                <div className="font-black text-xs text-[#0F172A] truncate">
                  {selectedHospital.name}
                </div>
                {selectedHospital.address && (
                  <div className="text-[10px] font-semibold text-slate-500 truncate">
                    {selectedHospital.address}
                  </div>
                )}
              </div>
              {!isHospitalLocked ? (
                <button
                  type="button"
                  onClick={handleClearHospital}
                  className="p-1 rounded-lg hover:bg-white text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                  title="Change hospital"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
            </div>
          ) : (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                placeholder="Type hospital name or address..."
                value={hospitalSearch}
                onFocus={() => setShowHospitalList(true)}
                onChange={(e) => {
                  setHospitalSearch(e.target.value);
                  setShowHospitalList(true);
                }}
                className="h-11 pl-9 pr-8 rounded-xl bg-white border-slate-200 font-semibold text-xs text-[#0F172A]"
              />
              {hospitalSearch && (
                <button
                  type="button"
                  onClick={() => setHospitalSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {showHospitalList && !isHospitalLocked && !selectedHospital && (
            <div className="absolute left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl divide-y divide-slate-100">
              {displayedHospitals.length === 0 ? (
                <div className="px-4 py-3 text-xs font-semibold text-slate-400">
                  No matching medical facilities
                </div>
              ) : (
                displayedHospitals.map((h) => (
                  <button
                    key={h._id}
                    type="button"
                    onClick={() => handleSelectHospital(h)}
                    className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 transition-colors"
                  >
                    <div className="font-bold text-xs text-[#0F172A]">{h.name}</div>
                    {h.address && (
                      <div className="text-[10px] font-medium text-slate-400">{h.address}</div>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* doctor live search dropdown */}
        <div className="space-y-2 relative" ref={doctorBoxRef}>
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
              Clinical Specialist ({displayedDoctors.length})
            </Label>
            {selectedDoctorId && (
              <Link
                to={`/doctors?id=${selectedDoctorId}`}
                className="text-[10px] font-black uppercase tracking-wider text-[#1E3A8A] hover:underline"
              >
                View Profile
              </Link>
            )}
          </div>

          {selectedDoctor ? (
            <div className="w-full min-h-12 px-4 py-2.5 rounded-xl border border-[#1E3A8A]/30 bg-indigo-50/40 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-black text-xs text-[#0F172A] truncate">
                  {formatDoctorName(selectedDoctor.name)}
                </div>
                <div className="text-[10px] font-semibold text-slate-500 truncate">
                  {selectedDoctor.specialization || "Doctor"} · Rs. {selectedDoctor.appointmentFee || 0}
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearDoctor}
                className="p-1 rounded-lg hover:bg-white text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                title="Change doctor (unlocks hospital)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                placeholder="Type doctor name or specialty..."
                value={doctorSearch}
                onFocus={() => setShowDoctorList(true)}
                onChange={(e) => {
                  setDoctorSearch(e.target.value);
                  setShowDoctorList(true);
                }}
                className="h-11 pl-9 pr-8 rounded-xl bg-white border-slate-200 font-semibold text-xs text-[#0F172A]"
              />
              {doctorSearch && (
                <button
                  type="button"
                  onClick={() => setDoctorSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {showDoctorList && !selectedDoctor && (
            <div className="absolute left-0 right-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl divide-y divide-slate-100">
              {displayedDoctors.length === 0 ? (
                <div className="px-4 py-3 text-xs font-semibold text-slate-400">
                  No matching clinical specialists
                </div>
              ) : (
                displayedDoctors.map((d) => (
                  <button
                    key={d._id}
                    type="button"
                    onClick={() => handleSelectDoctor(d)}
                    className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 transition-colors"
                  >
                    <div className="font-bold text-xs text-[#0F172A]">
                      {formatDoctorName(d.name)}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500">
                      {d.specialization || "Doctor"} · Rs. {d.appointmentFee || 0}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* date input */}
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
            Preferred Date
          </Label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={getNepalToday()}
            className="h-12 rounded-xl bg-slate-50 border-slate-200 font-bold text-xs"
          />
        </div>

        {/* payment choice */}
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
            Settlement Method
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod("online")}
              className={`px-4 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${
                paymentMethod === "online"
                  ? "bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-md"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              }`}
            >
              💳 Online Pre-Pay
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("pay_later")}
              className={`px-4 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${
                paymentMethod === "pay_later"
                  ? "bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-md"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              }`}
            >
              💵 Cash on Site
            </button>
          </div>
        </div>

        {/* submit button */}
        <Button
          onClick={bookAppointment}
          className="w-full rounded-xl py-6 font-black bg-[#1E3A8A] text-white hover:bg-[#2563EB] shadow-lg uppercase tracking-widest text-xs"
          disabled={!session?.accessToken || !selectedHospitalId || !selectedDoctorId || loading}
        >
          {loading ? "Processing..." : "Confirm Booking"}
        </Button>
      </CardContent>
    </Card>
  );
}
