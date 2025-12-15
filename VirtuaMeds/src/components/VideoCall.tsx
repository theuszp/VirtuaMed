import React, { useRef, useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useUser } from '../contexts/UserContext';
import { PhoneOff, VideoOff, MicOff, Video as VideoIcon, Mic, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface VideoCallProps {
  conversationId: string;
  recipientId: string;
  onCallEnd: () => void;
}

const servers = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },
  ],
  iceCandidatePoolSize: 10,
};

export default function VideoCall({ conversationId, recipientId, onCallEnd }: VideoCallProps) {
  const { user } = useUser();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'ringing' | 'connecting' | 'connected' | 'ended' | 'error'>('idle');
  const [receivedOffer, setReceivedOffer] = useState<RTCSessionDescriptionInit | null>(null); // To store offer when ringing
  const [error, setError] = useState<string | null>(null);
  const callInitiator = useRef<boolean>(false); // To determine who sends the offer

  const currentUserId = user?.id; // Assuming user context has id

  // --- Utility Functions ---
  const sendSignal = useCallback(async (type: string, payload: any) => {
    if (!currentUserId) {
      console.error("Cannot send signal: current user ID is not available.");
      return;
    }
    const { error } = await supabase.from('call_signals').insert({
      conversation_id: conversationId,
      sender_id: currentUserId,
      receiver_id: recipientId,
      type,
      payload,
    });
    if (error) {
      console.error('Error sending signal:', error.message);
      setError('Failed to send call signal.');
    }
  }, [conversationId, currentUserId, recipientId]);

  const toggleMute = useCallback(() => {
    if (localStream.current) {
      localStream.current.getAudioTracks().forEach(track => (track.enabled = !track.enabled));
      setIsMuted(prev => !prev);
    }
  }, []);

  const toggleCamera = useCallback(() => {
    if (localStream.current) {
      localStream.current.getVideoTracks().forEach(track => (track.enabled = !track.enabled));
      setIsCameraOff(prev => !prev);
    }
  }, []);

  const endCall = useCallback(async () => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
    if (localStream.current) {
      localStream.current.getTracks().forEach(track => track.stop());
      localStream.current = null;
    }
    setCallStatus('ended');
    setReceivedOffer(null); // Clear received offer on call end
    // Send a signal to the other party that the call has ended
    await sendSignal('call_end', { by: currentUserId });
    onCallEnd();
  }, [currentUserId, onCallEnd, sendSignal]);


  // --- WebRTC Setup ---
  const setupPeerConnection = useCallback(() => {
    peerConnection.current = new RTCPeerConnection(servers);

    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal('iceCandidate', event.candidate.toJSON());
      }
    };

    peerConnection.current.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    if (localStream.current) {
      localStream.current.getTracks().forEach((track) => {
        peerConnection.current?.addTrack(track, localStream.current!);
      });
    }

    peerConnection.current.onconnectionstatechange = () => {
      console.log('Peer connection state:', peerConnection.current?.connectionState);
      if (peerConnection.current?.connectionState === 'connected') {
        setCallStatus('connected');
        setError(null);
      } else if (peerConnection.current?.connectionState === 'disconnected' || peerConnection.current?.connectionState === 'failed') {
        if (callStatus === 'connected' || callStatus === 'connecting') { // Only end if it was a connected call or connecting
          console.warn('Call disconnected or failed.');
          setError('Call disconnected unexpectedly.');
          endCall();
        }
      }
    };
     peerConnection.current.oniceconnectionstatechange = () => {
      console.log('ICE connection state:', peerConnection.current?.iceConnectionState);
      if (peerConnection.current?.iceConnectionState === 'disconnected' || peerConnection.current?.iceConnectionState === 'failed') {
        if (callStatus === 'connected' || callStatus === 'connecting') {
          setError('ICE connection failed or disconnected. Attempting to reconnect...');
          // Optional: implement retry logic or automatically end call
        }
      } else if (peerConnection.current?.iceConnectionState === 'closed') {
        console.log('ICE connection closed.');
      }
    };


  }, [sendSignal, endCall, callStatus]);

  // --- Call Actions ---
  const startCall = useCallback(async () => {
    setError(null);
    setCallStatus('calling');
    callInitiator.current = true;

    try {
      localStream.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream.current;
      }
      setupPeerConnection();

      const offer = await peerConnection.current?.createOffer();
      await peerConnection.current?.setLocalDescription(offer);
      await sendSignal('offer', { sdp: peerConnection.current?.localDescription });
    } catch (err: any) {
      console.error('Error starting call:', err);
      setError(`Failed to get media: ${err.message || err}. Please check camera/mic permissions.`);
      setCallStatus('error');
      endCall();
    }
  }, [setupPeerConnection, sendSignal, endCall]);

  const answerCall = useCallback(async (offer: RTCSessionDescriptionInit) => {
    setError(null);
    setCallStatus('connecting'); // Set to connecting while preparing to answer

    try {
      localStream.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream.current;
      }
      setupPeerConnection();

      await peerConnection.current?.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await peerConnection.current?.createAnswer();
      await peerConnection.current?.setLocalDescription(answer);
      await sendSignal('answer', { sdp: peerConnection.current?.localDescription });
    } catch (err: any) {
      console.error('Error answering call:', err);
      setError(`Failed to answer call: ${err.message || err}.`);
      setCallStatus('error');
      endCall();
    }
  }, [setupPeerConnection, sendSignal, endCall]);

  const handleAcceptCall = useCallback(() => {
    if (receivedOffer) {
      answerCall(receivedOffer);
      setReceivedOffer(null); // Clear the offer once accepted
    }
  }, [receivedOffer, answerCall]);

  const handleRejectCall = useCallback(async () => {
    await sendSignal('call_reject', { by: currentUserId });
    setCallStatus('idle');
    setReceivedOffer(null); // Clear the offer on reject
    onCallEnd(); // Go back to chat
  }, [currentUserId, onCallEnd, sendSignal]);


  // --- Supabase Realtime Signaling Listener ---
  useEffect(() => {
    if (!currentUserId || !conversationId) return;

    const channel = supabase
      .channel(`call_signals_${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'call_signals',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          const signal = payload.new as {
            sender_id: string;
            type: string;
            payload: any;
            receiver_id: string;
          };

          // Ignore signals not meant for us or sent by us
          if (signal.receiver_id !== currentUserId || signal.sender_id === currentUserId) {
            return;
          }

          console.log('Received signal:', signal.type, signal.payload);

          switch (signal.type) {
            case 'offer':
              if (callStatus === 'idle' || callStatus === 'ringing') {
                setReceivedOffer(signal.payload.sdp); // Store the offer
                setCallStatus('ringing');
              }
              break;
            case 'answer':
              if (peerConnection.current && peerConnection.current.remoteDescription === null) {
                await peerConnection.current.setRemoteDescription(new RTCSessionDescription(signal.payload.sdp));
              }
              break;
            case 'iceCandidate':
              if (peerConnection.current && signal.payload) {
                try {
                  await peerConnection.current.addIceCandidate(new RTCIceCandidate(signal.payload));
                } catch (e) {
                  console.error('Error adding received ICE candidate', e);
                }
              }
              break;
            case 'call_end':
                console.log('Call ended by other party.');
                setError('Call ended by other party.');
                if (callStatus !== 'ended') { // Prevent infinite loop if we also sent endCall
                  endCall();
                }
                break;
            case 'call_reject':
                if (callStatus === 'calling') {
                    console.log('Your call was rejected by the other party.');
                    setError('A chamada foi rejeitada.');
                    setCallStatus('ended'); // End the call for the initiator
                    setReceivedOffer(null);
                    onCallEnd();
                }
                break;
            default:
              console.warn('Unknown signal type:', signal.type);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      if (peerConnection.current) {
        peerConnection.current.close();
        peerConnection.current = null;
      }
      if (localStream.current) {
        localStream.current.getTracks().forEach(track => track.stop());
        localStream.current = null;
      }
      setReceivedOffer(null); // Clear offer on unmount
    };
  }, [conversationId, currentUserId, callStatus, answerCall, endCall, onCallEnd]); // Added onCallEnd to dependencies


  // Render based on call status
  if (callStatus === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg shadow-md">
        <VideoIcon size={48} className="text-gray-400 mb-4" />
        <p className="text-lg text-gray-700 mb-4">Pronto para iniciar uma chamada de vídeo.</p>
        {error && <p className="text-red-500 mb-2">{error}</p>}
        <button
          onClick={startCall}
          className="bg-purple-600 text-white px-6 py-3 rounded-full hover:bg-purple-700 transition-colors flex items-center gap-2 text-lg"
        >
          <VideoIcon size={24} /> Iniciar Chamada
        </button>
      </div>
    );
  }

  if (callStatus === 'calling' || callStatus === 'ringing' || callStatus === 'connecting') {
    return (
      <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg shadow-md">
        <Loader2 className="animate-spin text-purple-600 mb-4" size={48} />
        <p className="text-lg text-gray-700">
          {callStatus === 'calling' ? 'Chamando...' : callStatus === 'ringing' ? 'Recebendo Chamada...' : 'Conectando...'}
        </p>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        {callStatus === 'ringing' && receivedOffer && (
             <div className="flex gap-4 mt-4">
              <button
                onClick={handleAcceptCall}
                className="bg-green-500 text-white px-6 py-3 rounded-full hover:bg-green-600 transition-colors flex items-center gap-2 text-lg"
              >
                <VideoIcon size={24} /> Atender
              </button>
              <button
                onClick={handleRejectCall}
                className="bg-red-500 text-white px-6 py-3 rounded-full hover:bg-red-600 transition-colors flex items-center gap-2 text-lg"
              >
                <PhoneOff size={24} /> Recusar
              </button>
            </div>
        )}
        {(callStatus === 'calling' || callStatus === 'connecting') && (
            <button
            onClick={endCall}
            className="bg-red-500 text-white px-6 py-3 rounded-full hover:bg-red-600 transition-colors flex items-center gap-2 text-lg mt-4"
          >
            <PhoneOff size={24} /> Encerrar
          </button>
        )}
      </div>
    );
  }

  if (callStatus === 'connected') {
    return (
      <div className="relative w-full h-full bg-black flex flex-col items-center justify-center">
        {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded-md z-10">
                {error}
            </div>
        )}
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Remote Video */}
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover"></video>

          {/* Local Video Overlay */}
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted // Mute local video to prevent echo
            className="absolute bottom-4 right-4 w-1/4 h-1/4 bg-gray-800 rounded-lg shadow-lg object-cover border-2 border-white"
          ></video>
        </div>

        {/* Controls */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 p-3 bg-gray-800 rounded-full shadow-lg z-10">
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full ${isMuted ? 'bg-red-500' : 'bg-gray-600'} text-white hover:opacity-80 transition-opacity`}
          >
            {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          <button
            onClick={toggleCamera}
            className={`p-3 rounded-full ${isCameraOff ? 'bg-red-500' : 'bg-gray-600'} text-white hover:opacity-80 transition-opacity`}
          >
            {isCameraOff ? <VideoOff size={24} /> : <VideoIcon size={24} />}
          </button>
          <button
            onClick={endCall}
            className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
          >
            <PhoneOff size={24} />
          </button>
        </div>
      </div>
    );
  }

  if (callStatus === 'ended') {
    return (
      <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg shadow-md">
        <PhoneOff size={48} className="text-gray-400 mb-4" />
        <p className="text-lg text-gray-700 mb-4">Chamada encerrada.</p>
        <button
          onClick={onCallEnd} // Allow user to close the video call component
          className="bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition-colors flex items-center gap-2 text-lg"
        >
          Voltar ao Chat
        </button>
      </div>
    );
  }

  return null;
}
