import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, CalendarDays } from "lucide-react";
import { getNepalToday } from "@/lib/utils";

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
            Medical Facility
          </Label>
          <select
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 font-bold text-xs text-[#0F172A] outline-none"
          >
            {hospitals.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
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
          <Label className="text-xs font-black uppercase tracking-wider text-slate-500">
            Clinical Specialist
          </Label>
          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 font-bold text-xs text-[#0F172A] outline-none"
          >
            {filteredDoctors.map((d) => (
              <option key={d._id} value={d._id}>
                Dr. {d.name} ({d.specialization || "Doctor"}) · ${d.appointmentFee || 0}
              </option>
            ))}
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
