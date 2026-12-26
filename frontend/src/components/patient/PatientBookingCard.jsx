import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, CalendarDays, Search } from "lucide-react";
import { getNepalToday, formatDoctorName } from "@/lib/utils";

// booking form card on the left side of the patient dashboard
export default function PatientBookingCard({
  hospitals,
  doctors,
  filteredDoctors,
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

  const hospitalQuery = hospitalSearch.trim().toLowerCase();
  const displayedHospitals = hospitalQuery
    ? hospitals.filter(
        (h) =>
          (h.name || "").toLowerCase().includes(hospitalQuery) ||
          (h.address || "").toLowerCase().includes(hospitalQuery)
      )
    : hospitals;

  const doctorQuery = doctorSearch.trim().toLowerCase();
  const displayedDoctors = doctorQuery
    ? filteredDoctors.filter(
        (d) =>
          (d.name || "").toLowerCase().includes(doctorQuery) ||
          (d.specialization || "").toLowerCase().includes(doctorQuery)
      )
    : filteredDoctors;

  const handleHospitalSearchChange = (e) => {
    const val = e.target.value;
    setHospitalSearch(val);
    const q = val.trim().toLowerCase();
    const matches = q
      ? hospitals.filter(
          (h) =>
            (h.name || "").toLowerCase().includes(q) ||
            (h.address || "").toLowerCase().includes(q)
        )
      : hospitals;
    if (!matches.some((h) => h._id === selectedHospitalId)) {
      setSelectedHospitalId(matches[0]?._id || "");
    }
  };

  const handleDoctorSearchChange = (e) => {
    const val = e.target.value;
    setDoctorSearch(val);
    const q = val.trim().toLowerCase();
    const matches = q
      ? filteredDoctors.filter(
          (d) =>
            (d.name || "").toLowerCase().includes(q) ||
            (d.specialization || "").toLowerCase().includes(q)
        )
      : filteredDoctors;
    if (!matches.some((d) => d._id === selectedDoctorId)) {
      setSelectedDoctorId(matches[0]?._id || "");
    }
  };

  return (
    <Card className="rounded-[24px] border border-slate-200 shadow-[0_10px_30px_rgba(15,23,42,0.06)] bg-white overflow-hidden">
      <CardHeader className="bg-slate-50 border-b border-slate-100 p-6 sm:p-8">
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
      </CardHeader>

      <CardContent className="p-6 sm:p-8 space-y-6">
        {/* hospital select */}
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
            Medical Facility ({displayedHospitals.length})
          </Label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search hospital name or address..."
              value={hospitalSearch}
              onChange={handleHospitalSearchChange}
              className="h-10 pl-9 rounded-xl bg-white border-slate-200 font-semibold text-xs text-[#0F172A]"
            />
          </div>
          <select
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 font-bold text-xs text-[#0F172A] outline-none"
          >
            {displayedHospitals.length === 0 ? (
              <option value="">No matching medical facilities</option>
            ) : (
              displayedHospitals.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name}
                </option>
              ))
            )}
          </select>
        </div>

        {/* specialization filter */}
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
            Specialization
          </Label>
          <select
            value={selectedSpecialization}
            onChange={handleSpecializationChange}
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

        {/* doctor select */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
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
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search doctor name or specialty..."
              value={doctorSearch}
              onChange={handleDoctorSearchChange}
              className="h-10 pl-9 rounded-xl bg-white border-slate-200 font-semibold text-xs text-[#0F172A]"
            />
          </div>
          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 font-bold text-xs text-[#0F172A] outline-none"
          >
            {displayedDoctors.length === 0 ? (
              <option value="">No matching clinical specialists</option>
            ) : (
              displayedDoctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {formatDoctorName(d.name)} ({d.specialization || "Doctor"}) · Rs. {d.appointmentFee || 0}
                </option>
              ))
            )}
          </select>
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
          disabled={!session?.accessToken || loading}
        >
          {loading ? "Processing..." : "Confirm Booking"}
        </Button>
      </CardContent>
    </Card>
  );
}
