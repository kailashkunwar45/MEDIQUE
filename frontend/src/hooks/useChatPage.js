import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { authFetch } from "@/lib/authFetch";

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

// custom hook for global chat page logic
export function useChatPage() {
  const [session, setSession] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideoCall, setActiveVideoCall] = useState(null);
  const [incomingCallData, setIncomingCallData] = useState(null);

  const socketRef = useRef(null);
  const chatEndRef = useRef(null);
  const activeConvRef = useRef(null);

  useEffect(() => {
    activeConvRef.current = activeConversationId;
  }, [activeConversationId]);

  // load conversations list from backend
  const loadConversations = async () => {
    try {
      const data = await authFetch("/api/chat/conversations");
      setConversations(data || []);
    } catch (e) {
      console.error("Failed to load conversations", e);
    } finally {
      setLoading(false);
    }
  };

  // load messages for the active conversation
  const loadMessages = async (appointmentId) => {
    try {
      const data = await authFetch(`/api/chat/${appointmentId}/messages`);
      if (appointmentId === activeConvRef.current) {
        setMessages(data.messages || []);
      }
    } catch (e) {
      console.error("Failed to load messages", e);
    }
  };

  // mark conversation as read
  const markAsRead = async (appointmentId) => {
    try {
      await authFetch("/api/chat/mark-read", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });
      setConversations((prev) =>
        prev.map((c) => (c.appointmentId === appointmentId ? { ...c, unreadCount: 0 } : c))
      );
    } catch (e) {
      console.error("Failed to mark as read", e);
    }
  };

  // clear chat history
  const deleteHistory = async () => {
    if (!activeConversationId || !confirm("Are you sure you want to PERMANENTLY delete all messages in this conversation?")) {
      return;
    }
    try {
      await authFetch("/api/chat/clear-history", {
        method: "POST",
        body: JSON.stringify({ appointmentId: activeConversationId }),
      });
      setMessages([]);
      setConversations((prev) =>
        prev.map((c) => (c.appointmentId === activeConversationId ? { ...c, lastMessage: undefined } : c))
      );
    } catch (e) {
      console.error("Failed to delete history", e);
    }
  };

  // send chat message
  const sendMessage = async () => {
    if (!inputText.trim() || !activeConversationId || !session) return;
    const text = inputText;
    setInputText("");

    // optimistic message
    const optimisticMsg = {
      _id: `temp-${Date.now()}`,
      appointmentId: activeConversationId,
      senderId: session._id,
      senderRole: session.role,
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      socketRef.current?.emit("sendMessage", {
        appointmentId: activeConversationId,
        text,
        token: session.accessToken,
      });
    } catch (e) {
      console.error("Failed to send message", e);
    }
  };

  // setup global socket and listeners
  useEffect(() => {
    const s = getSession();
    setSession(s);
    if (s?.accessToken) {
      loadConversations();
      const socket = io();
      socketRef.current = socket;
      socket.emit("registerUser", { token: s.accessToken });

      socket.on("incomingVideoCall", (data) => {
        setIncomingCallData(data);
      });

      socket.on("message", (msg) => {
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.appointmentId === msg.appointmentId) {
              return {
                ...conv,
                lastMessage: {
                  text: msg.text,
                  createdAt: msg.createdAt,
                  senderId: msg.senderId,
                },
                unreadCount: msg.appointmentId === activeConvRef.current ? 0 : conv.unreadCount + 1,
              };
            }
            return conv;
          })
        );

        if (msg.appointmentId === activeConvRef.current) {
          setMessages((prev) => {
            const exists = prev.some(
              (m) =>
                m.text === msg.text &&
                m.senderId === msg.senderId &&
                Math.abs(new Date(m.createdAt).getTime() - new Date(msg.createdAt).getTime()) < 10000
            );
            if (exists) {
              return prev.map((m) => (m.text === msg.text && m._id.startsWith("temp-") ? msg : m));
            }
            return [...prev, msg];
          });
        }
      });

      return () => {
        socket.disconnect();
      };
    }
  }, []);

  // load messages whenever active chat changes
  useEffect(() => {
    if (activeConversationId && session) {
      loadMessages(activeConversationId);
      markAsRead(activeConversationId);
      socketRef.current?.emit("joinChat", {
        appointmentId: activeConversationId,
        token: session.accessToken,
      });
    } else {
      setMessages([]);
    }
  }, [activeConversationId, session]);

  // auto scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeConv = conversations.find((c) => c.appointmentId === activeConversationId);
  const filteredConversations = conversations.filter((c) =>
    (c.partner?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return {
    session,
    conversations,
    filteredConversations,
    activeConversationId,
    setActiveConversationId,
    activeConv,
    messages,
    inputText,
    setInputText,
    loading,
    searchQuery,
    setSearchQuery,
    activeVideoCall,
    setActiveVideoCall,
    incomingCallData,
    setIncomingCallData,
    socketRef,
    chatEndRef,
    sendMessage,
    deleteHistory,
  };
}
