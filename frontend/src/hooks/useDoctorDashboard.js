import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useRouter } from "@/hooks/useRouter";
import { useSearchParams } from "@/hooks/useSearchParams";

// helper to read session saved in browser storage
function getSession() {
  const raw = typeof window !== "undefined" ? localStorage.getItem("mediqueue_session") : null;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// custom hook that holds all state and actions for the doctor dashboard
export function useDoctorDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // main dashboard state
  const [session, setSession] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // active tab state synced with url
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "requests");

  // chat and modal state
  const [openChatIds, setOpenChatIds] = useState([]);
  const [messagesMap, setMessagesMap] = useState({});
  const [chatTextMap, setChatTextMap] = useState({});
  const [chatRequests, setChatRequests] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});

  // interaction state
  const [expandedAppointmentId, setExpandedAppointmentId] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [showDeclineInput, setShowDeclineInput] = useState(null);
  const [appointmentTimeMap, setAppointmentTimeMap] = useState({});
  const [selectedHistoryIds, setSelectedHistoryIds] = useState([]);
  const [newFeeRequest, setNewFeeRequest] = useState("");

  // prescription and announcement modals
  const [prescriptionModalAppt, setPrescriptionModalAppt] = useState(null);
  const [viewingPrescription, setViewingPrescription] = useState(null);
  const [announcingId, setAnnouncingId] = useState(null);
  const [callingNextId, setCallingNextId] = useState(null);
  const [queueStatusMap, setQueueStatusMap] = useState({});

  // socket references
  const socketRef = useRef(null);
  const globalSocketRef = useRef(null);
  const chatEndRefs = useRef({});
  const openChatIdsRef = useRef([]);

  // logout function
  const logout = () => {
    localStorage.removeItem("mediqueue_session");
    window.location.href = "/login";
  };

  // helper function to make authenticated api requests
  const authFetch = async (path, init = {}) => {
    const s = getSession();
    if (!s?.accessToken) throw new Error("Not logged in");

    const res = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${s.accessToken}`,
        ...(init.headers || {}),
      },
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json?.message || `Request failed (${res.status})`);
    return json;
  };

  // load user data from backend to sync profile
  const loadUserData = async () => {
    try {
      const freshUser = await authFetch("/api/users/me");
      const s = getSession();
      if (s && freshUser) {
        const updated = { ...s, ...freshUser };
        localStorage.setItem("mediqueue_session", JSON.stringify(updated));
        setSession(updated);
      }
    } catch (e) {
      console.error("Failed to sync user data", e);
    }
  };

  // load live queue status for a hospital + current doctor
  const loadLiveQueueStatus = async (hospitalId, doctorId = session?._id) => {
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

  // load all appointments for current doctor
  const loadAppointments = async () => {
    if (session?.isApprovedBySuperAdmin === false) return;
    setError("");
    setLoading(true);
    try {
      const data = await authFetch("/api/appointments/doctor");
      const list = Array.isArray(data) ? data : [];
      setAppointments(list);
      const seen = new Set();
      list.forEach((a) => {
        const hospitalId = a.hospitalId?._id;
        const doctorId = a.doctorId?._id || session?._id;
        if (a.status === "confirmed" && hospitalId && doctorId) {
          const key = `${hospitalId}_${doctorId}`;
          if (!seen.has(key)) {
            seen.add(key);
            void loadLiveQueueStatus(hospitalId, doctorId);
          }
        }
      });
    } catch (e) {
      setError(e?.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  // load hospitals assigned to this doctor
  const loadDoctorHospitals = async () => {
    if (session?.isApprovedBySuperAdmin === false) return;
    try {
      const s = getSession();
      if (!s) return;
      const res = await fetch(`/api/users/me`, {
        headers: { Authorization: `Bearer ${s.accessToken}` },
      });
      const data = await res.json();
      if (data.hospitalIds) {
        const list = await Promise.all(
          data.hospitalIds.map((id) =>
            fetch(`/api/hospitals/detail?id=${id}`, {
              headers: { Authorization: `Bearer ${s.accessToken}` },
            }).then((r) => r.json().then((d) => d.hospital))
          )
        );
        setHospitals(list.filter((h) => Boolean(h)));
      }
    } catch (e) {
      console.error("Failed to load hospitals", e);
    }
  };

  // load pending chat requests from patients
  const loadChatRequests = async () => {
    if (session?.isApprovedBySuperAdmin === false) return;
    try {
      const data = await authFetch("/api/chat/pending-requests");
      setChatRequests(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load chat requests", e);
    }
  };

  // tab switch handler
  const handleTabChange = (value) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    router.push(`/doctor?${params.toString()}`);
  };

  // sync tab from url params
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && ["requests", "chat-requests", "current", "past"].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // check auth role on initial render
  useEffect(() => {
    const s = getSession();
    if (s && s.role !== "doctor") {
      window.location.href = `/${s.role}`;
      return;
    }
    setSession(s);
    if (s?.accessToken) {
      void loadUserData();
    }
  }, []);

  // sync open chats reference
  useEffect(() => {
    openChatIdsRef.current = openChatIds;
    openChatIds.forEach((id) => {
      setUnreadCounts((prev) => ({ ...prev, [id]: 0 }));
    });
  }, [openChatIds]);

  // handle initial data load and socket listeners
  useEffect(() => {
    if (!session?.accessToken) return;

    void loadAppointments();
    void loadDoctorHospitals();
    void loadChatRequests();

    // connect global socket for real-time notifications
    const socket = io();
    globalSocketRef.current = socket;
    socket.emit("registerUser", { token: session.accessToken });

    socket.on("messageNotification", (msg) => {
      if (!openChatIdsRef.current.includes(msg.appointmentId)) {
        setUnreadCounts((prev) => ({
          ...prev,
          [msg.appointmentId]: (prev[msg.appointmentId] || 0) + 1,
        }));
      }
    });

    socket.on("feeUpdateNotification", async (data) => {
      try {
        const s = getSession();
        if (!s?.accessToken) return;
        const res = await fetch(`/api/users/me`, {
          headers: { Authorization: `Bearer ${s.accessToken}` },
        });
        const fresh = await res.json();
        const updated = { ...s, appointmentFee: fresh.appointmentFee, pendingFeeUpdate: fresh.pendingFeeUpdate };
        localStorage.setItem("mediqueue_session", JSON.stringify(updated));
        setSession(updated);
      } catch {}

      const statusLabel = data.status === "approved" ? "APPROVED" : "DECLINED";
      const reasonText = data.reason ? ` Reason: "${data.reason}"` : "";
      setInfo(`Fee request ${statusLabel}. New Fee: Rs. ${data.newFee}.${reasonText}`);
    });

    return () => {
      socket.disconnect();
    };
  }, [session?.accessToken]);

  // handle appointment chat messages socket
  useEffect(() => {
    if (!socketRef.current) return;
    const socket = socketRef.current;

    const handleMessage = (msg) => {
      setMessagesMap((prev) => ({
        ...prev,
        [msg.appointmentId]: [...(prev[msg.appointmentId] || []), msg],
      }));
      setTimeout(() => {
        chatEndRefs.current[msg.appointmentId]?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    };

    socket.on("message", handleMessage);
    return () => {
      socket.off("message", handleMessage);
    };
  }, [socketRef.current]);

  // doctor actions
  const acceptAppointment = async (appointmentId, appointmentTime) => {
    const timeVal = (appointmentTime ?? appointmentTimeMap[appointmentId] ?? "").trim();
    if (!timeVal) {
      setError("Please select an appointment time before accepting.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await authFetch("/api/appointments/accept", {
        method: "POST",
        body: JSON.stringify({ appointmentId, appointmentTime: timeVal }),
      });
      const assignedToken = res?.appointment?.tokenNumber;
      setInfo(
        assignedToken
          ? `Appointment accepted! Token #${assignedToken} assigned for ${timeVal}.`
          : "Appointment accepted! You can now chat with the patient."
      );
      setAppointmentTimeMap((prev) => {
        const next = { ...prev };
        delete next[appointmentId];
        return next;
      });
      await loadAppointments();
    } catch (e) {
      setError(e?.message || "Failed to accept");
    } finally {
      setLoading(false);
    }
  };

  const declineAppointment = async (appointmentId) => {
    if (!declineReason) {
      setError("Please provide a reason for declining.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/appointments/decline", {
        method: "POST",
        body: JSON.stringify({ appointmentId, reason: declineReason }),
      });
      setInfo("Appointment declined.");
      setShowDeclineInput(null);
      setDeclineReason("");
      await loadAppointments();
    } catch (e) {
      setError(e?.message || "Failed to decline");
    } finally {
      setLoading(false);
    }
  };

  const changeHospital = async (appointmentId, hospitalId) => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/appointments/change-hospital", {
        method: "PUT",
        body: JSON.stringify({ appointmentId, hospitalId }),
      });
      setInfo("Hospital updated. Patient has been notified.");
      await loadAppointments();
    } catch (e) {
      setError(e?.message || "Failed to change hospital");
    } finally {
      setLoading(false);
    }
  };

  const completeAppointment = async (appointmentId) => {
    if (!noteText || noteText.trim().length < 10) {
      setError("Please provide detailed clinical notes (min 10 chars) before completing.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/appointments/complete", {
        method: "POST",
        body: JSON.stringify({ appointmentId, doctorNotes: noteText }),
      });
      setInfo("Appointment marked as completed.");
      setNoteText("");
      setExpandedAppointmentId(null);
      await loadAppointments();
    } catch (e) {
      setError(e?.message || "Failed to complete");
    } finally {
      setLoading(false);
    }
  };

  const togglePaymentStatus = async (appointmentId) => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch(`/api/appointments/${appointmentId}/payment-status`, { method: "PUT" });
      setInfo("Payment status updated.");
      await loadAppointments();
    } catch (e) {
      setError(e?.message || "Failed to update payment status");
    } finally {
      setLoading(false);
    }
  };

  const openChat = async (appointmentId) => {
    if (openChatIds.includes(appointmentId)) {
      setOpenChatIds((prev) => prev.filter((id) => id !== appointmentId));
      return;
    }
    setError("");
    if (!messagesMap[appointmentId]) {
      try {
        const history = await authFetch(`/api/chat/${appointmentId}/messages`);
        setMessagesMap((prev) => ({ ...prev, [appointmentId]: history?.messages || [] }));
      } catch (e) {
        setError(e?.message || "Cannot load history");
      }
    }
    setOpenChatIds((prev) => [...prev, appointmentId]);

    const s = getSession();
    if (!socketRef.current) {
      socketRef.current = io();
    }
    socketRef.current.emit("joinChat", { appointmentId, token: s?.accessToken });
  };

  const sendChat = (appointmentId) => {
    const text = (chatTextMap[appointmentId] || "").trim();
    if (!appointmentId || !text || !socketRef.current) return;
    const s = getSession();
    socketRef.current.emit("sendMessage", { appointmentId, token: s?.accessToken, text });
    setChatTextMap((prev) => ({ ...prev, [appointmentId]: "" }));
  };

  const requestFeeUpdate = async () => {
    if (!newFeeRequest || isNaN(Number(newFeeRequest))) return;
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/users/request-fee-update", {
        method: "POST",
        body: JSON.stringify({ newFee: Number(newFeeRequest) }),
      });
      setInfo("Fee update request submitted for Super Admin review.");
      setNewFeeRequest("");
      const s = getSession();
      if (s) {
        s.pendingFeeUpdate = { newFee: Number(newFeeRequest), status: "pending", requestedAt: new Date() };
        localStorage.setItem("mediqueue_session", JSON.stringify(s));
        setSession(s);
      }
    } catch (e) {
      setError(e?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const respondToChatRequest = async (connectionId, action) => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/chat/respond", {
        method: "POST",
        body: JSON.stringify({ connectionId, action }),
      });
      setInfo(`Chat request ${action}d successfully.`);
      await loadChatRequests();
    } catch (e) {
      setError(e?.message || "Failed to respond");
    } finally {
      setLoading(false);
    }
  };

  const reconnectWithPatient = async (patientId) => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await authFetch("/api/chat/reconnect", {
        method: "POST",
        body: JSON.stringify({ patientId }),
      });
      setInfo("Reconnected with patient. You can now chat.");
    } catch (e) {
      setError(e?.message || "Failed to reconnect");
    } finally {
      setLoading(false);
    }
  };

  const handleCallNext = async (hospitalId, appointmentId) => {
    setError("");
    setInfo("");
    setCallingNextId(appointmentId);
    try {
      const s = getSession();
      const doctorId = s?._id || session?._id;
      const queueRes = await fetch(`/api/queues/status?hospitalId=${hospitalId}&doctorId=${doctorId}`);
      const qData = await queueRes.json().catch(() => ({}));
      if (!queueRes.ok || !qData?._id) {
        setError(qData?.message || "No queue found for today.");
        return;
      }

      const callRes = await fetch("/api/queues/call-next", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${s?.accessToken}`,
        },
        body: JSON.stringify({ queueId: qData._id }),
      });
      const callData = await callRes.json().catch(() => ({}));
      if (!callRes.ok) {
        setError(callData?.message || "Failed to call next patient.");
        return;
      }

      setInfo(`Now serving Token #${callData?.queue?.currentToken ?? qData.currentToken}.`);
      await loadLiveQueueStatus(hospitalId, doctorId);
      await loadAppointments();
    } catch (err) {
      setError(err?.message || "Failed to call next patient.");
    } finally {
      setCallingNextId(null);
    }
  };

  const handleAnnounceToken = async (hospitalId, appointmentId, tokenNumber) => {
    setAnnouncingId(appointmentId);
    try {
      const queueRes = await fetch(`/api/queues/status?hospitalId=${hospitalId}&doctorId=${session?._id}`);
      if (queueRes.ok) {
        const qData = await queueRes.json();
        await fetch("/api/queues/announce", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          body: JSON.stringify({ queueId: qData._id }),
        });
        setInfo(`📢 Token #${tokenNumber || qData.currentToken} announced on Waiting Room Display!`);
      } else {
        setInfo(`📢 Token #${tokenNumber || "1"} called.`);
      }
    } catch (err) {
      console.error("Error announcing token:", err);
    } finally {
      setTimeout(() => setAnnouncingId(null), 1500);
    }
  };

  const handleViewPrescription = async (appointmentId) => {
    try {
      const res = await fetch(`/api/prescriptions/appointment/${appointmentId}`, {
        headers: { Authorization: `Bearer ${session?.accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setViewingPrescription(data);
      } else {
        setError("No formal prescription generated yet for this record.");
      }
    } catch (err) {
      setError("Failed to load prescription record");
    }
  };

  const toggleHistorySelection = (id, e) => {
    if (e) e.stopPropagation();
    setSelectedHistoryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
      await loadAppointments();
    } catch (e) {
      setError(e?.message || "Failed to delete history");
    } finally {
      setLoading(false);
    }
  };

  // filtered lists
  const pending = appointments.filter((a) => a.status === "pending");
  const confirmed = appointments.filter((a) => a.status === "confirmed");
  const past = appointments.filter((a) => ["completed", "declined", "cancelled"].includes(a.status));

  // daily capacity calculation
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
  const todayAppointments = appointments.filter((a) => {
    const d = new Date(a.date);
    return d >= todayStart && d < todayEnd && a.status !== "cancelled" && a.status !== "declined";
  });
  const maxDailyCapacity = 8;
  const capacityCount = todayAppointments.length;
  const capacityPercent = Math.min(100, Math.round((capacityCount / maxDailyCapacity) * 100));

  return {
    session,
    setSession,
    appointments,
    hospitals,
    loading,
    error,
    setError,
    info,
    setInfo,
    activeTab,
    handleTabChange,
    openChatIds,
    messagesMap,
    chatTextMap,
    setChatTextMap,
    chatRequests,
    unreadCounts,
    expandedAppointmentId,
    setExpandedAppointmentId,
    noteText,
    setNoteText,
    declineReason,
    setDeclineReason,
    showDeclineInput,
    setShowDeclineInput,
    appointmentTimeMap,
    setAppointmentTimeMap,
    selectedHistoryIds,
    newFeeRequest,
    setNewFeeRequest,
    prescriptionModalAppt,
    setPrescriptionModalAppt,
    viewingPrescription,
    setViewingPrescription,
    announcingId,
    callingNextId,
    queueStatusMap,
    chatEndRefs,
    logout,
    loadAppointments,
    acceptAppointment,
    declineAppointment,
    changeHospital,
    completeAppointment,
    togglePaymentStatus,
    openChat,
    toggleChat: openChat,
    sendChat,
    requestFeeUpdate,
    respondToChatRequest,
    reconnectWithPatient,
    handleCallNext,
    handleAnnounceToken,
    handleViewPrescription,
    toggleHistorySelection,
    deleteHistory,
    pending,
    confirmed,
    past,
    capacityCount,
    maxDailyCapacity,
    capacityPercent,
  };
}
