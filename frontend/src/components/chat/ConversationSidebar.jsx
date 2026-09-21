import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Search, User as UserIcon } from "lucide-react";
import { format } from "date-fns";

// left sidebar showing conversation list with search and unread badges
export default function ConversationSidebar({
  filteredConversations,
  activeConversationId,
  setActiveConversationId,
  searchQuery,
  setSearchQuery,
}) {
  return (
    <div
      className={`w-full lg:w-96 border-r border-slate-200 bg-white/50 backdrop-blur-sm flex flex-col ${
        activeConversationId ? "hidden lg:flex" : "flex"
      }`}
    >
      {/* search box */}
      <div className="p-6">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-[#1E3A8A] transition-colors" />
          <Input
            placeholder="Search active channels..."
            className="pl-11 h-12 rounded-[16px] bg-white border-slate-200 focus:border-[#1E3A8A]/50 focus:ring-0 text-xs font-bold text-slate-700 placeholder:text-slate-400 shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* channels list */}
      <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-6">
        {filteredConversations.length === 0 ? (
          <div className="text-center py-20 px-6 space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto">
              <MessageSquare className="text-slate-400 w-8 h-8" />
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
              No Active Channels Found
            </p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isActive = activeConversationId === conv.appointmentId;

            return (
              <div
                key={conv.appointmentId}
                onClick={() => setActiveConversationId(conv.appointmentId)}
                className={`group relative p-4 rounded-[24px] cursor-pointer transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] shadow-2xl shadow-blue-500/20"
                    : "hover:bg-slate-100"
                }`}
              >
                <div className="flex gap-4">
                  <div className="relative">
                    <div
                      className={`w-14 h-14 rounded-[18px] flex items-center justify-center border transition-all duration-300 ${
                        isActive ? "bg-white/20 border-white/30" : "bg-slate-100 border-slate-200"
                      }`}
                    >
                      <UserIcon className={`w-6 h-6 ${isActive ? "text-white" : "text-slate-400"}`} />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3
                        className={`text-sm font-black truncate uppercase tracking-tight ${
                          isActive ? "text-white" : "text-[#0F172A]"
                        }`}
                      >
                        {conv.partner?.name || "Participant"}
                      </h3>
                      {conv.lastMessage?.createdAt && (
                        <span
                          className={`text-[9px] font-black uppercase tracking-widest ${
                            isActive ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {format(new Date(conv.lastMessage.createdAt), "HH:mm")}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <p
                        className={`text-xs font-medium truncate pr-2 ${
                          isActive ? "text-blue-100" : "text-slate-500"
                        }`}
                      >
                        {conv.lastMessage?.text || "No messages yet"}
                      </p>
                      {conv.unreadCount > 0 && !isActive && (
                        <Badge className="bg-rose-500 hover:bg-rose-600 text-white border-0 font-black text-[9px] px-2 py-0.5 rounded-full animate-pulse shadow-md">
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
