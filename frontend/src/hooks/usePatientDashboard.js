import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { authFetch } from "@/lib/authFetch";
import { getNepalToday } from "@/lib/utils";

// helper to get session from local storage
function getSession() {
  const raw = typeof window !== "undefined" ? localStorage.getItem("mediqueue_session") : null;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// custom hook managing patient appointments, booking, chat, and prescriptions
export function usePatientDashboard() {
  const [session, setSession] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorHospitals, setDoctorHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [date, setDate] = useState(() => getNepalToday());
  const [paymentMethod, setPaymentMethod] = useState("pay_later");
  const [appointments, setAppointments] = useState([]);
  const [activeChatAppointmentId, setActiveChatAppointmentId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [currentView, setCurrentView] = useState("active");
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [selectedHistoryIds, setSelectedHistoryIds] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [viewingPrescription, setViewingPrescription] = useState(null);
  const [queueStatusMap, setQueueStatusMap] = useState({});

  const chatEndRef = useRef(null);
  const socketRef = useRef(null);
  const globalSocketRef = useRef(null);
  const activeChatRef = useRef(null);
  const joinedQueuesRef = useRef([]);

  // specializations list
  const standardSpecializations = [
    "Cardiology", "Dermatology", "ENT", "Gastroenterology",
    "General Practice", "Gynecology", "Neurology", "Oncology",
    "Ophthalmology", "Orthopedics", "Pediatrics", "Psychiatry",
    "Radiology", "Urology"
  ];
  const derivedSpecializations = doctors.map((d) => d.specialization).filter(Boolean);
  const availableSpecializations = Array.from(new Set([...standardSpecializations, ...derivedSpecializations])).sort();

  const filteredDoctors = selectedSpecialization
    ? doctors.filter((d) => (d.specialization || "").toLowerCase() === selectedSpecialization.toLowerCase())
    : doctors;

  // handle specialization selection
  const handleSpecializationChange = (e) => {
    const spec = e.target.value;
    setSelectedSpecialization(spec);
    const newFiltered = spec
      ? doctors.filter((d) => (d.specialization || "").toLowerCase() === spec.toLowerCase())
      : doctors;
    if (newFiltered.length > 0) {
      setSelectedDoctorId(newFiltered[0]._id);
    } else {
      setSelectedDoctorId("");
    }
  };

  // load patient prescriptions
  const loadPrescriptions = async () => {
    try {
      const data = await authFetch("/api/prescriptions/patient");
      setPrescriptions(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load prescriptions", e);
    }
  };

  // load live queue status for a hospital + doctor
  const loadLiveQueueStatus = async (hospitalId, doctorId) => {
    if (!hospitalId || !doctorId) return;
    const key = `${hospitalId}_${doctorId}`;
    try {
      const res = await fetch(`/api/queues/status?hospitalId=${hospitalId}&doctorId=${doctorId}`);
      if (res.ok) {
        const data = await res.json();
        setQueueStatusMap((prev) => ({ ...prev, [key]: data }));
      }
    } catch (e) {
      console.error("Failed to fetch live queue", e);
    }
  };

  // load appointments
  const loadMyAppointments = async () => {
    try {
      const data = await authFetch("/api/appointments/my");
      setAppointments(Array.isArray(data) ? data : []);
      if (Array.isArray(data)) {
        data.forEach((a) => {
          if (a.status === "confirmed" && a.hospitalId?._id && a.doctorId?._id) {
            loadLiveQueueStatus(a.hospitalId._id, a.doctorId._id);
          }
        });
      }
    } catch (e) {
      setError("Failed to load your appointments");
    }
  };

  // load hospitals & doctors
  const loadHospitalsAndDoctors = async () => {
    try {
      const [hospData, docData] = await Promise.all([
        authFetch("/api/hospitals"),
        authFetch("/api/users/doctors"),
      ]);
      const hospitalList = Array.isArray(hospData) ? hospData : hospData?.hospitals || [];
      const doctorList = Array.isArray(docData) ? docData : docData?.doctors || [];
      setHospitals(hospitalList);
      setDoctors(doctorList);
      if (hospitalList.length) setSelectedHospitalId(hospitalList[0]._id);
      if (doctorList.length) setSelectedDoctorId(doctorList[0]._id);
    } catch (e) {
      setError(e?.message || "Could not load booking options");
    }
  };

  // auth check & initial load
  useEffect(() => {
    const s = getSession();
    if (s && s.role !== "patient") {
      window.location.href = `/${s.role === "hospital_admin" ? "hospital-admin" : s.role === "super_admin" ? "super-admin" : s.role}`;
      return;
    }
    setSession(s);
    if (s?.accessToken) {
      loadMyAppointments();
      loadPrescriptions();
      loadHospitalsAndDoctors();

      const socket = io();
      globalSocketRef.current = socket;

      const handleConnect = () => {
        socket.emit("registerUser", { token: s.accessToken });
        joinedQueuesRef.current.forEach(({ hospitalId, doctorId }) => {
          socket.emit("joinQueue", { hospitalId, doctorId });
        });
      };

      const handleMessageNotification = (msg) => {
        if (activeChatRef.current !== msg.appointmentId) {
          setUnreadCounts((prev) => ({
            ...prev,
            [msg.appointmentId]: (prev[msg.appointmentId] || 0) + 1,
          }));
        }
      };

      const handleQueueUpdated = (payload) => {
        if (payload?.hospitalId && payload?.doctorId) {
          loadLiveQueueStatus(payload.hospitalId, payload.doctorId);
        }
      };

      socket.on("connect", handleConnect);
      socket.on("messageNotification", handleMessageNotification);
      socket.on("queueUpdated", handleQueueUpdated);
      if (socket.connected) {
        handleConnect();
      }

      return () => {
        socket.off("connect", handleConnect);
        socket.off("messageNotification", handleMessageNotification);
        socket.off("queueUpdated", handleQueueUpdated);
        socket.disconnect();
        globalSocketRef.current = null;
      };
    }
  }, []);

  // join queue rooms for each confirmed appointment
  useEffect(() => {
    const uniqueQueues = new Map();
    appointments.forEach((a) => {
      const hospitalId = a.hospitalId?._id || a.hospitalId;
      const doctorId = a.doctorId?._id || a.doctorId;
      if (a.status === "confirmed" && hospitalId && doctorId) {
        uniqueQueues.set(`${hospitalId}_${doctorId}`, {
          hospitalId: String(hospitalId),
          doctorId: String(doctorId),
        });
      }
    });
    joinedQueuesRef.current = Array.from(uniqueQueues.values());

    const socket = globalSocketRef.current;
    if (socket && socket.connected) {
      joinedQueuesRef.current.forEach(({ hospitalId, doctorId }) => {
        socket.emit("joinQueue", { hospitalId, doctorId });
      });
    }
  }, [appointments, session?.accessToken]);

  // sync active chat ref
  useEffect(() => {
    activeChatRef.current = activeChatAppointmentId;
    if (activeChatAppointmentId) {
      setUnreadCounts((prev) => ({ ...prev, [activeChatAppointmentId]: 0 }));
    }
  }, [activeChatAppointmentId]);

  // handle appointment booking
  const bookAppointment = async () => {
    setError("");
    setInfo("");
    if (!selectedHospitalId || !selectedDoctorId || !date) {
      setError("Please select hospital, doctor, and date");
      return;
    }
    setLoading(true);
    try {
      await authFetch("/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          hospitalId: selectedHospitalId,
          doctorId: selectedDoctorId,
          date,
          paymentMethod,
        }),
      });
      setInfo("Appointment booked successfully!");
      loadMyAppointments();
    } catch (e) {
      setError(e?.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  // cancel appointment
  const cancelAppointment = async (appointmentId) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await authFetch("/api/appointments/cancel", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });
      setInfo("Appointment cancelled successfully.");
      loadMyAppointments();
    } catch (e) {
      setError(e?.message || "Cancellation failed");
    }
  };

  // toggle history selection
  const toggleHistorySelection = (id, e) => {
    if (e) e.stopPropagation();
    setSelectedHistoryIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // delete history records
  const deleteHistory = async (ids = selectedHistoryIds) => {
    if (!ids || ids.length === 0) return;
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/appointments/history", {
        method: "DELETE",
        body: JSON.stringify({ appointmentIds: ids }),
      });
      setInfo("History record(s) deleted.");
      setSelectedHistoryIds([]);
      await loadMyAppointments();
    } catch (e) {
      setError(e?.message || "Failed to delete history");
    } finally {
      setLoading(false);
    }
  };

  return {
    session,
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
    appointments,
    activeChatAppointmentId,
    setActiveChatAppointmentId,
    messages,
    setMessages,
    chatText,
    setChatText,
    loading,
    error,
    info,
    currentView,
    setCurrentView,
    expandedHistoryId,
    setExpandedHistoryId,
    unreadCounts,
    selectedHistoryIds,
    prescriptions,
    viewingPrescription,
    setViewingPrescription,
    queueStatusMap,
    chatEndRef,
    socketRef,
    bookAppointment,
    cancelAppointment,
    toggleHistorySelection,
    deleteHistory,
  };
}
