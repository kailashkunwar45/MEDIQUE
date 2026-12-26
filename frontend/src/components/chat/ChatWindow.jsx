import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send, ArrowLeft, Video, Trash2, ShieldCheck, User as UserIcon } from "lucide-react";
import { format } from "date-fns";
import { formatDoctorName } from "@/lib/utils";

// main chat window displaying messages, video call button, and input field
export default function ChatWindow({
  activeConv,
  activeConversationId,
  setActiveConversationId,
  messages,
  session,
  inputText,
  setInputText,
  sendMessage,
  deleteHistory,
  chatEndRef,
  setActiveVideoCall,
}) {
  // if no conversation is selected
  if (!activeConv) {
    return (
      <div className="hidden lg:flex flex-1 items-center justify-center bg-slate-50/50 p-8 text-center">
        <div className="max-w-md space-y-6 animate-in fade-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-white rounded-[32px] border border-slate-200 flex items-center justify-center mx-auto shadow-sm">
            <MessageSquare className="w-10 h-10 text-[#1E3A8A]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black uppercase text-[#0F172A] tracking-tight">
              Direct Clinical Channel
            </h2>
            <p className="text-xs font-bold text-slate-400 leading-relaxed uppercase tracking-wider">
              Select an authorized patient or doctor connection from the sidebar to establish a secure link.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 flex flex-col bg-white ${!activeConversationId ? "hidden lg:flex" : "flex"}`}>
      {/* chat header */}
      <div className="h-20 border-b border-slate-200 px-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden rounded-xl text-slate-500 hover:text-[#0F172A]"
            onClick={() => setActiveConversationId(null)}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          {activeConv.partner?.role === "doctor" && activeConv.partner?._id ? (
            <Link
              to={`/doctors?id=${activeConv.partner._id}`}
              className="flex items-center gap-4 group"
              title="View public doctor profile"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-sm group-hover:bg-indigo-100 transition-colors">
                {formatDoctorName(activeConv.partner?.name).replace(/^Dr\.?\s+/i, "")[0]?.toUpperCase() || "D"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-[#0F172A] uppercase tracking-tight group-hover:text-[#1E3A8A] group-hover:underline">
                    {formatDoctorName(activeConv.partner?.name)}
                  </h2>
                  <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
                  </span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {activeConv.partner?.specialization || "Doctor"} · View Profile
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-sm">
                {activeConv.partner?.name?.[0]?.toUpperCase() || "U"}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-[#0F172A] uppercase tracking-tight">
                    {activeConv.partner?.name}
                  </h2>
                  <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
                  </span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Patient
                </p>
              </div>
            </div>
          )}
        </div>

        {/* call and clear history buttons */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => {
              setActiveVideoCall({
                appointmentId: activeConv.appointmentId,
                targetUserId: activeConv.partner?._id,
                peerName: activeConv.partner?.name,
                peerRole: activeConv.partner?.role,
                isIncoming: false,
              });
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-4 py-2 font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-emerald-600/20"
          >
            <Video className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start Video Call</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
            onClick={deleteHistory}
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* message stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
        {messages.map((m) => {
          const isMe = String(m.senderId) === String(session?._id);

          return (
            <div key={m._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] p-4 rounded-[20px] text-sm shadow-sm ${isMe
                  ? "bg-[#1E3A8A] text-white rounded-tr-none shadow-blue-500/10"
                  : "bg-white text-[#0F172A] rounded-tl-none border border-slate-200/80"
                  }`}
              >
                {!isMe && (
                  <div className="text-[9px] font-black opacity-50 uppercase mb-1 tracking-widest">
                    {m.senderRole}
                  </div>
                )}
                <div className="font-medium leading-relaxed break-words">{m.text}</div>
                <div
                  className={`text-[8px] mt-2 font-bold opacity-40 uppercase tracking-tighter ${isMe ? "text-right text-white" : "text-slate-500"
                    }`}
                >
                  {format(new Date(m.createdAt), "HH:mm")}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* message input box */}
      <div className="p-4 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-3"
        >
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a secure transmission..."
            className="h-14 rounded-2xl bg-slate-50 border-slate-200 focus:bg-white text-sm font-semibold px-5 shadow-inner"
          />
          <Button
            type="submit"
            className="h-14 px-8 rounded-2xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white font-black uppercase text-xs tracking-widest shadow-lg shadow-blue-900/20"
          >
            <Send className="w-4 h-4 mr-2" /> Send
          </Button>
        </form>
      </div>
    </div>
  );
}
