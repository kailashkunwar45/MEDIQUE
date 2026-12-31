import { useState, useEffect } from "react";
import { useRouter } from "@/hooks/useRouter";
import { authFetch } from "@/lib/authFetch";

// helper to get session from storage
function getSession() {
  const raw = typeof window !== "undefined" ? localStorage.getItem("mediqueue_session") : null;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// custom hook for super admin dashboard data and management actions
export function useSuperAdminDashboard() {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [stats, setStats] = useState(null);
  const [pendingHospitals, setPendingHospitals] = useState([]);
  const [approvedHospitals, setApprovedHospitals] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [approvedDoctors, setApprovedDoctors] = useState([]);
  const [feeRequests, setFeeRequests] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [cancellingApptId, setCancellingApptId] = useState(null);
  const [cancelApptReason, setCancelApptReason] = useState("");
  const [viewingDoctor, setViewingDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [rejectingFeeFor, setRejectingFeeFor] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const logout = () => {
    localStorage.removeItem("mediqueue_session");
    window.location.href = "/login";
  };

  // load all data from backend
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, pHospitals, aHospitals, pDoctors, aDoctors, fRequests, allAppointments] = await Promise.all([
        authFetch("/api/super-admin/stats"),
        authFetch("/api/super-admin/hospitals/pending"),
        authFetch("/api/super-admin/hospitals/approved"),
        authFetch("/api/super-admin/doctors/pending"),
        authFetch("/api/super-admin/doctors/approved"),
        authFetch("/api/super-admin/doctors/fees/pending"),
        authFetch("/api/super-admin/appointments"),
      ]);
      setStats(statsData && typeof statsData === "object" ? statsData : null);
      setPendingHospitals(Array.isArray(pHospitals) ? pHospitals : []);
      setApprovedHospitals(Array.isArray(aHospitals) ? aHospitals : []);
      setPendingDoctors(Array.isArray(pDoctors) ? pDoctors : []);
      setApprovedDoctors(Array.isArray(aDoctors) ? aDoctors : []);
      setFeeRequests(Array.isArray(fRequests) ? fRequests : []);
      setAppointments(Array.isArray(allAppointments) ? allAppointments : []);
    } catch (e) {
      setError(e?.message || "Failed to sync global data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const s = getSession();
    setSession(s);
    loadData();
  }, []);

  // hospital approval / reject
  const handleHospitalApproval = async (hospitalId, status) => {
    try {
      await authFetch("/api/super-admin/hospitals/approve", {
        method: "POST",
        body: JSON.stringify({ hospitalId, status }),
      });
      loadData();
    } catch (e) {
      setError("Hospital action failed");
    }
  };

  // remove hospital
  const handleRemoveHospital = async (hospitalId) => {
    if (!confirm("Are you sure you want to PERMANENTLY remove this hospital?")) return;
    try {
      await authFetch(`/api/super-admin/hospitals/${hospitalId}`, { method: "DELETE" });
      loadData();
    } catch (e) {
      setError("Remove hospital failed");
    }
  };

  // ban/unban hospital
  const handleBanHospital = async (hospitalId, currentBanStatus) => {
    const reason = !currentBanStatus ? prompt("Enter ban reason:") : "";
    if (!currentBanStatus && !reason) return;
    try {
      await authFetch("/api/super-admin/hospitals/ban", {
        method: "POST",
        body: JSON.stringify({ hospitalId, isBanned: !currentBanStatus, reason }),
      });
      loadData();
    } catch (e) {
      setError("Ban action failed");
    }
  };

  // doctor approval / reject
  const handleDoctorApproval = async (doctorId, status) => {
    try {
      await authFetch("/api/super-admin/doctors/approve", {
        method: "POST",
        body: JSON.stringify({ doctorId, status }),
      });
      loadData();
    } catch (e) {
      setError("Doctor action failed");
    }
  };

  // remove doctor
  const handleRemoveDoctor = async (doctorId) => {
    if (!confirm("Are you sure you want to PERMANENTLY remove this doctor?")) return;
    try {
      await authFetch(`/api/super-admin/doctors/${doctorId}`, { method: "DELETE" });
      loadData();
    } catch (e) {
      setError("Remove doctor failed");
    }
  };

  // ban/unban doctor
  const handleBanDoctor = async (doctorId, currentBanStatus) => {
    const reason = !currentBanStatus ? prompt("Enter ban reason:") : "";
    if (!currentBanStatus && !reason) return;
    try {
      await authFetch("/api/super-admin/doctors/ban", {
        method: "POST",
        body: JSON.stringify({ userId: doctorId, isBanned: !currentBanStatus, reason }),
      });
      loadData();
    } catch (e) {
      setError("Ban action failed");
    }
  };

  // fee update approval / rejection
  const handleFeeApproval = async (doctorId, status, reason) => {
    if (status === "rejected" && !reason) {
      setRejectingFeeFor(doctorId);
      return;
    }
    setError("");
    setInfo("");
    try {
      await authFetch("/api/super-admin/doctors/fees/approve", {
        method: "POST",
        body: JSON.stringify({ doctorId, status, reason }),
      });
      setInfo(`Fee update ${status === "approved" ? "approved" : "declined"} successfully.`);
      setRejectingFeeFor(null);
      setRejectReason("");
      loadData();
    } catch (e) {
      setError(e?.message || "Fee action failed");
    }
  };

  // cancel pending or accepted appointment globally
  const handleCancelAppointment = async (appointmentId, reason) => {
    setError("");
    setInfo("");
    try {
      await authFetch("/api/super-admin/appointments/cancel", {
        method: "POST",
        body: JSON.stringify({ appointmentId, reason }),
      });
      setInfo("Appointment cancelled successfully.");
      setCancellingApptId(null);
      setCancelApptReason("");
      loadData();
    } catch (e) {
      setError(e?.message || "Failed to cancel appointment");
    }
  };

  return {
    session,
    stats,
    pendingHospitals,
    approvedHospitals,
    pendingDoctors,
    approvedDoctors,
    feeRequests,
    appointments,
    cancellingApptId,
    setCancellingApptId,
    cancelApptReason,
    setCancelApptReason,
    viewingDoctor,
    setViewingDoctor,
    loading,
    error,
    info,
    rejectingFeeFor,
    setRejectingFeeFor,
    rejectReason,
    setRejectReason,
    logout,
    handleHospitalApproval,
    handleRemoveHospital,
    handleBanHospital,
    handleDoctorApproval,
    handleRemoveDoctor,
    handleBanDoctor,
    handleFeeApproval,
    handleCancelAppointment,
  };
}
