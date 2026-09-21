import { Navbar } from "@/components/Navbar";
import VideoCallModal from "@/components/VideoCallModal";
import { useChatPage } from "@/hooks/useChatPage";
import ConversationSidebar from "@/components/chat/ConversationSidebar";
import ChatWindow from "@/components/chat/ChatWindow";
import IncomingCallModal from "@/components/chat/IncomingCallModal";

// main chat page for direct communication between doctors and patients
export default function GlobalChatPage() {
  const {
    session,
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
  } = useChatPage();

  // loading spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="w-12 h-12 border-4 border-[#1E3A8A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col text-slate-900">
      {/* top navbar */}
      <Navbar session={session} />

      {/* main chat container */}
      <div className="flex-1 flex overflow-hidden">
        {/* left conversations sidebar */}
        <ConversationSidebar
          filteredConversations={filteredConversations}
          activeConversationId={activeConversationId}
          setActiveConversationId={setActiveConversationId}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* right chat message area */}
        <ChatWindow
          activeConv={activeConv}
          activeConversationId={activeConversationId}
          setActiveConversationId={setActiveConversationId}
          messages={messages}
          session={session}
          inputText={inputText}
          setInputText={setInputText}
          sendMessage={sendMessage}
          deleteHistory={deleteHistory}
          chatEndRef={chatEndRef}
          setActiveVideoCall={setActiveVideoCall}
        />
      </div>

      {/* incoming call popup */}
      <IncomingCallModal
        incomingCallData={incomingCallData}
        setIncomingCallData={setIncomingCallData}
        setActiveVideoCall={setActiveVideoCall}
      />

      {/* active video call full modal */}
      {activeVideoCall && (
        <VideoCallModal
          socket={socketRef.current}
          appointmentId={activeVideoCall.appointmentId}
          targetUserId={activeVideoCall.targetUserId}
          peerName={activeVideoCall.peerName}
          peerRole={activeVideoCall.peerRole}
          isIncoming={activeVideoCall.isIncoming}
          incomingOffer={activeVideoCall.incomingOffer}
          onClose={() => setActiveVideoCall(null)}
        />
      )}
    </div>
  );
}
