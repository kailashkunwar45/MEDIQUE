import { Link } from "react-router-dom";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Activity, Bell, FileText, Megaphone, MessageSquare, ShieldCheck, Stethoscope } from "lucide-react";
import StatusBadge from "./StatusBadge";

// tab displaying current active appointments, patient chat, and conclusion notes
export default function ActiveEncountersTab({ dash }) {
  const {
    confirmed,
    session,
    loading,
    togglePaymentStatus,
    setPrescriptionModalAppt,
    announcingId,
    callingNextId,
    queueStatusMap,
    handleCallNext,
    handleAnnounceToken,
    openChatIds,
    toggleChat,
    unreadCounts,
    expandedAppointmentId,
    setExpandedAppointmentId,
    messagesMap,
    chatEndRefs,
    chatTextMap,
    setChatTextMap,
    sendChat,
    noteText,
    setNoteText,
    completeAppointment,
  } = dash;

  // show empty state if no active appointments
  if (confirmed.length === 0) {
    return (
      <div className="text-center py-32 bg-white rounded-[32px] border border-dashed border-slate-200 shadow-sm">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Activity className="text-slate-300 w-10 h-10" />
        </div>
        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">
          No active clinical encounters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-10">
      {confirmed.map((a) => {
        const isChatOpen = openChatIds.includes(a._id);
        const isConcluding = expandedAppointmentId === a._id;
        const queueKey = `${a.hospitalId?._id}_${a.doctorId?._id || session?._id}`;
        const queueInfo = queueStatusMap?.[queueKey];

        return (
          <Card key={a._id} className="rounded-[32px] border-none shadow-[0_20px_50px_rgba(15,23,42,0.08)] overflow-hidden bg-white">
            <div className="flex flex-col lg:flex-row">
              {/* left patient info summary */}
              <div className="p-10 lg:w-1/3 bg-slate-50/50 border-r border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-5 mb-8">
                    <div className="w-16 h-16 rounded-[20px] bg-emerald-500 text-white flex items-center justify-center text-2xl font-black shadow-xl shadow-emerald-500/20">
                      {a.patientId.name[0]}
                    </div>
                    <div>
                      <CardTitle className="text-xl font-black text-[#0F172A] uppercase tracking-tighter">
                        {a.patientId.name}
                      </CardTitle>
                      <StatusBadge status={a.status} />
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Token Number</span>
                      <span className="text-[11px] font-black text-[#0F172A] uppercase">
                        {a.tokenNumber ? `#${a.tokenNumber}` : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Time</span>
                      <span className="text-[11px] font-black text-[#1E3A8A] uppercase">
                        {a.appointmentTime || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Now Serving</span>
                      <span className="text-[11px] font-black text-emerald-600 uppercase">#{queueInfo?.currentToken ?? "—"}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Medical Hub</span>
                      <Link to={`/hospitals/detail?id=${a.hospitalId._id}`} className="text-[11px] font-black text-[#1E3A8A] uppercase text-right hover:underline">
                        {a.hospitalId.name}
                      </Link>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Window</span>
                      <span className="text-[11px] font-black text-[#0F172A] uppercase">{new Date(a.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Settlement</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`font-black text-[9px] uppercase tracking-widest ${a.paymentStatus === "paid" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"}`}>
                          {a.paymentStatus}
                        </Badge>
                        {a.paymentMethod === "pay_later" && (
                          <button onClick={() => togglePaymentStatus(a._id)} disabled={loading} className="p-1 rounded-full hover:bg-slate-100 transition-colors" title="Toggle Payment Status">
                            <Activity className="w-3 h-3 text-slate-400" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* action buttons */}
                <div className="mt-6 flex flex-col gap-2.5 pt-5 border-t border-slate-100">
                  <Button
                    className="w-full rounded-[14px] bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-[9px] tracking-wider h-11 shadow-sm"
                    disabled={callingNextId === a._id}
                    onClick={() => handleCallNext(a.hospitalId._id, a._id)}
                  >
                    {callingNextId === a._id ? "Calling Next..." : "Call Next"}
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button className="w-full rounded-[14px] bg-purple-600 hover:bg-purple-700 text-white font-black uppercase text-[9px] tracking-wider h-11 shadow-sm flex items-center justify-center space-x-1" onClick={() => setPrescriptionModalAppt(a)}>
                      <FileText className="w-3.5 h-3.5 mr-1" />
                      <span>Prescription</span>
                    </Button>
                    <Button variant="outline" className="w-full rounded-[14px] border-blue-200 hover:bg-blue-50 text-blue-700 font-black uppercase text-[9px] tracking-wider h-11 shadow-sm flex items-center justify-center space-x-1" disabled={announcingId === a._id} onClick={() => handleAnnounceToken(a.hospitalId._id, a._id, a.tokenNumber)}>
                      <Megaphone className={`w-3.5 h-3.5 mr-1 ${announcingId === a._id ? "animate-bounce text-blue-600" : ""}`} />
                      <span>{announcingId === a._id ? "Announcing..." : "Announce"}</span>
                    </Button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button className="flex-1 w-full rounded-[14px] bg-[#1E3A8A] hover:bg-[#2563EB] text-white font-black uppercase text-[9px] tracking-widest h-11 shadow-md relative px-2" onClick={() => toggleChat(a._id)}>
                      {isChatOpen ? "Close Chat" : "Chat Patient"}
                      {!isChatOpen && unreadCounts[a._id] > 0 && (
                        <div className="absolute -top-2 -right-2 flex items-center justify-center bg-rose-500 text-white text-[10px] font-black w-6 h-6 rounded-full shadow-lg animate-bounce z-10 border-2 border-white">
                          <Bell className="w-3 h-3 mr-0.5" />
                          {unreadCounts[a._id]}
                        </div>
                      )}
                    </Button>
                    <Button className="flex-1 w-full rounded-[14px] bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-black uppercase text-[9px] tracking-widest h-11 px-2" onClick={() => setExpandedAppointmentId(isConcluding ? null : a._id)}>
                      {isConcluding ? "Close Panel" : "Conclude"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* right pane (chat, conclude notes form, or idle message) */}
              <div className="flex-1 flex flex-col bg-white">
                {isChatOpen ? (
                  <div className="flex flex-col h-[600px]">
                    <div className="bg-slate-50/30 p-6 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Chat: Secured</span>
                      </div>
                      <MessageSquare className="w-4 h-4 text-slate-300" />
                    </div>
                    <div className="flex-1 overflow-y-auto p-10 space-y-6">
                      {(!messagesMap[a._id] || messagesMap[a._id].length === 0) ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-30">
                          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <MessageSquare className="w-8 h-8 text-slate-400" />
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-widest">Await transmission...</p>
                        </div>
                      ) : (
                        messagesMap[a._id].map((m) => {
                          const isMe = String(m.senderId) === String(session?._id);
                          return (
                            <div key={m._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                              <div className={`max-w-[80%] p-5 rounded-[24px] text-sm shadow-sm border ${isMe ? "bg-[#1E3A8A] text-white rounded-tr-none border-[#1E3A8A]/10" : "bg-white text-[#0F172A] rounded-tl-none border-slate-100"}`}>
                                {!isMe && <div className="text-[9px] font-black opacity-40 uppercase mb-2 tracking-widest">{m.senderRole}</div>}
                                <div className="font-medium leading-relaxed">{m.text}</div>
                                <div className={`text-[8px] mt-3 font-black opacity-30 uppercase tracking-tighter ${isMe ? "text-right" : ""}`}>
                                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={(el) => { chatEndRefs.current[a._id] = el; }} />
                    </div>
                    <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex gap-4">
                      <Input placeholder="Type a message..." value={chatTextMap[a._id] || ""} onChange={(e) => setChatTextMap((prev) => ({ ...prev, [a._id]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && sendChat(a._id)} className="rounded-[18px] h-16 bg-white border-slate-200 font-bold px-6 shadow-inner" />
                      <Button onClick={() => sendChat(a._id)} className="rounded-[18px] h-16 px-10 font-black bg-[#1E3A8A] hover:bg-[#2563EB] text-white shadow-lg">CHAT</Button>
                    </div>
                  </div>
                ) : isConcluding ? (
                  <div className="p-12 flex flex-col h-full justify-between animate-in fade-in zoom-in-95 duration-500">
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#D4AF37]/10 rounded-[14px] flex items-center justify-center">
                          <ShieldCheck className="text-[#D4AF37] w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-black text-[#0F172A] uppercase tracking-tighter">Conclude Encounter</h3>
                      </div>
                      <p className="text-sm text-slate-500 font-bold leading-relaxed">Enter mandatory session notes, diagnostic findings, and prescriptions to finalize this patient's medical record.</p>
                      <textarea className="w-full h-72 rounded-[24px] bg-slate-50 border border-slate-100 focus:border-[#1E3A8A]/30 focus:bg-white p-8 text-sm text-[#0F172A] font-medium resize-none transition-all outline-none shadow-inner" placeholder="Symptoms identified, diagnostic findings, prescriptions authorized..." value={noteText} onChange={(e) => setNoteText(e.target.value)} required />
                    </div>
                    <Button className="w-full h-20 rounded-[20px] text-[10px] font-black uppercase tracking-[0.2em] bg-[#1E3A8A] hover:bg-[#2563EB] text-white shadow-2xl mt-10" onClick={() => completeAppointment(a._id)}>
                      Save Record & Complete
                    </Button>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-20 text-center opacity-40">
                    <div className="max-w-[400px] space-y-8">
                      <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center mx-auto border border-slate-100 shadow-xl">
                        <Stethoscope className="text-slate-200 w-12 h-12" />
                      </div>
                      <p className="text-slate-400 font-bold text-sm italic leading-loose">"Precision in diagnosis, excellence in care. Utilize the secure terminal to synchronize with patient and archive medical data."</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
