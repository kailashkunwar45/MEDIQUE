import React, { useState, useEffect, useRef } from 'react';
import { 
  PhoneOff, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  ScreenShare, 
  Maximize2, 
  Minimize2, 
  ShieldCheck,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VideoCallModal({
  socket,
  appointmentId,
  targetUserId,
  peerName,
  peerRole,
  isIncoming = false,
  incomingOffer = null,
  onClose,
}) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [callConnected, setCallConnected] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoDisabled, setIsVideoDisabled] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const modalRef = useRef(null);

  // Call timer
  useEffect(() => {
    let timer;
    if (callConnected) {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [callConnected]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Setup WebRTC PeerConnection & Media
  useEffect(() => {
    let localMediaStream = null;

    const rtcConfig = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };

    const pc = new RTCPeerConnection(rtcConfig);
    pcRef.current = pc;

    // Handle incoming ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('iceCandidate', {
          targetUserId,
          candidate: event.candidate,
        });
      }
    };

    // Handle remote tracks
    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
        setCallConnected(true);
      }
    };

    // Get User Media
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(async (stream) => {
        localMediaStream = stream;
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        stream.getTracks().forEach((track) => {
          pc.addTrack(track, stream);
        });

        if (isIncoming && incomingOffer) {
          // Responder
          await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          socket.emit('acceptVideoCall', {
            token: localStorage.getItem('token'),
            appointmentId,
            targetUserId,
            answer,
          });
        } else {
          // Caller
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);

          socket.emit('initiateVideoCall', {
            token: localStorage.getItem('token'),
            appointmentId,
            targetUserId,
            offer,
          });
        }
      })
      .catch((err) => {
        console.error('Camera/Mic access error:', err);
      });

    // Socket Listeners
    const handleVideoCallAccepted = async (data) => {
      if (data.answer && pcRef.current) {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(data.answer));
        setCallConnected(true);
      }
    };

    const handleIceCandidate = async (data) => {
      if (data.candidate && pcRef.current) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (e) {
          console.error('Error adding ICE candidate:', e);
        }
      }
    };

    const handleVideoCallEnded = () => {
      handleEndCall();
    };

    if (socket) {
      socket.on('videoCallAccepted', handleVideoCallAccepted);
      socket.on('videoCallIceCandidate', handleIceCandidate);
      socket.on('videoCallEnded', handleVideoCallEnded);
    }

    return () => {
      if (localMediaStream) {
        localMediaStream.getTracks().forEach((track) => track.stop());
      }
      if (pc) {
        pc.close();
      }
      if (socket) {
        socket.off('videoCallAccepted', handleVideoCallAccepted);
        socket.off('videoCallIceCandidate', handleIceCandidate);
        socket.off('videoCallEnded', handleVideoCallEnded);
      }
    };
  }, []);

  const handleToggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioMuted(!audioTrack.enabled);
      }
    }
  };

  const handleToggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoDisabled(!videoTrack.enabled);
      }
    }
  };

  const handleToggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        
        if (pcRef.current) {
          const sender = pcRef.current.getSenders().find((s) => s.track && s.track.kind === 'video');
          if (sender) {
            sender.replaceTrack(screenTrack);
          }
        }

        screenTrack.onended = () => {
          // Restore camera video track
          if (localStream) {
            const camTrack = localStream.getVideoTracks()[0];
            if (pcRef.current) {
              const sender = pcRef.current.getSenders().find((s) => s.track && s.track.kind === 'video');
              if (sender) sender.replaceTrack(camTrack);
            }
          }
          setIsScreenSharing(false);
        };

        setIsScreenSharing(true);
      } catch (err) {
        console.error('Screen sharing error:', err);
      }
    } else {
      if (localStream) {
        const camTrack = localStream.getVideoTracks()[0];
        if (pcRef.current) {
          const sender = pcRef.current.getSenders().find((s) => s.track && s.track.kind === 'video');
          if (sender) sender.replaceTrack(camTrack);
        }
      }
      setIsScreenSharing(false);
    }
  };

  const handleEndCall = () => {
    if (socket) {
      socket.emit('endVideoCall', {
        appointmentId,
        targetUserId,
      });
    }
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (pcRef.current) {
      pcRef.current.close();
    }
    onClose();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      modalRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl">
      <div 
        ref={modalRef}
        className="relative w-full max-w-5xl h-[85vh] bg-[#0F172A] border border-white/10 rounded-[36px] shadow-2xl overflow-hidden flex flex-col justify-between"
      >
        {/* Top Header Bar */}
        <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between p-6 bg-gradient-to-b from-slate-950/80 to-transparent">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">{peerName || 'Remote Peer'}</h3>
              <p className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider">
                {peerRole === 'doctor' ? 'Consulting Doctor' : 'Patient Encounter'} • {callConnected ? formatTimer(callDuration) : 'Connecting...'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Encrypted Teleconsult
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              className="text-slate-400 hover:text-white rounded-xl"
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Video Canvas Area */}
        <div className="relative flex-1 w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden">
          {/* Main Remote Video Stream */}
          {remoteStream ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center space-y-4 text-center p-8">
              <div className="w-24 h-24 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 animate-pulse">
                <Video className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Calling {peerName || 'Participant'}...</h4>
                <p className="text-xs text-slate-400 mt-1">Waiting for connection to be established</p>
              </div>
            </div>
          )}

          {/* Floating Local Video (Picture-in-Picture) */}
          <div className="absolute bottom-24 right-6 z-20 w-44 sm:w-56 aspect-video bg-slate-900 border-2 border-white/20 rounded-2xl shadow-2xl overflow-hidden">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover mirror"
            />
            {isVideoDisabled && (
              <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-slate-400 text-xs font-semibold">
                Camera Off
              </div>
            )}
            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-black/60 text-[10px] text-white font-semibold">
              You
            </div>
          </div>
        </div>

        {/* Bottom Floating Control Dock */}
        <div className="absolute bottom-6 inset-x-0 z-20 flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-3 bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-full px-6 py-3 shadow-2xl">
            {/* Audio Toggle */}
            <button
              onClick={handleToggleAudio}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isAudioMuted ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isAudioMuted ? 'Unmute Mic' : 'Mute Mic'}
            >
              {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Video Toggle */}
            <button
              onClick={handleToggleVideo}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isVideoDisabled ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isVideoDisabled ? 'Turn On Camera' : 'Turn Off Camera'}
            >
              {isVideoDisabled ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>

            {/* Screen Share */}
            <button
              onClick={handleToggleScreenShare}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isScreenSharing ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
            >
              <ScreenShare className="w-5 h-5" />
            </button>

            {/* End Call */}
            <button
              onClick={handleEndCall}
              className="w-14 h-12 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-600/30 transition-all font-bold"
              title="End Teleconsultation"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
