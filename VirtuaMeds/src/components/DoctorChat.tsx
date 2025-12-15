import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useUser } from '../contexts/UserContext';
import { MessageSquare, Send, Video, Loader2 } from 'lucide-react';
import VideoCall from './VideoCall';
import { v4 as uuidv4 } from 'uuid';

interface Profile {
  id: string;
  name: string;
  role: 'patient' | 'doctor';
  email: string;
  crm?: string;
}

interface Conversation {
  id: string;
  patient_id: string;
  doctor_id: string;
  created_at: string;
  patient_profile?: Profile;
  doctor_profile?: Profile;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  profiles?: { name: string };
}

// Helper function to format message dates
const formatMessageDate = (dateString: string) => {
  const messageDate = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (messageDate.toDateString() === today.toDateString()) {
    return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (messageDate.toDateString() === yesterday.toDateString()) {
    return 'Ontem ' + messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else {
    return messageDate.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
};

export default function DoctorChat() {
  const { user: currentUserContext } = useUser();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false); // New state for messages loading
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [remoteParticipantId, setRemoteParticipantId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<any | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleVideoCall = useCallback((conversation: Conversation) => {
    if (!currentUserId || !conversation) return;

    const recipient = userProfile?.role === 'doctor'
      ? conversation.patient_id
      : conversation.doctor_id;

    if (recipient) {
      setRemoteParticipantId(recipient);
      setIsVideoCallActive(true);
    } else {
      console.error('Could not determine recipient for video call.');
    }
  }, [currentUserId, userProfile]);

  useEffect(() => {
    async function fetchUserAndProfile() {
      setLoading(true);
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        console.error('Error fetching session:', sessionError?.message);
        setLoading(false);
        return;
      }

      setCurrentUserId(session.user.id);

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError.message);
        setLoading(false);
        return;
      }
      setUserProfile(profileData as Profile);
      setLoading(false);
    }
    fetchUserAndProfile();
  }, []);

  useEffect(() => {
    async function fetchConversations() {
      if (!currentUserId || !userProfile) return;

      const roleColumn = userProfile.role === 'doctor' ? 'doctor_id' : 'patient_id';
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          patient_profile:patient_id (id, name, role),
          doctor_profile:doctor_id (id, name, role)
        `)
        .eq(roleColumn, currentUserId);

      if (error) {
        console.error('Error fetching conversations:', error.message);
      } else {
        setConversations(data || []);
      }
    }
    fetchConversations();
  }, [currentUserId, userProfile]);

  useEffect(() => {
    async function fetchMessages() {
      if (!selectedConversation) {
        setMessages([]);
        return;
      }

      setMessagesLoading(true); // Start loading messages
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          profiles(name)
        `)
        .eq('conversation_id', selectedConversation.id)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error.message);
        setMessages([]); // Clear messages on error
      } else {
        setMessages(data || []);
      }
      setMessagesLoading(false); // End loading messages
    }
    fetchMessages();
  }, [selectedConversation]);

  useEffect(() => {
    if (!selectedConversation || !currentUserId) return;

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel(`chat_room_${selectedConversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedConversation.id}`,
        },
        async (payload) => {
          const newMessagePayload = payload.new as Message;
          const { data: senderProfile, error } = await supabase
            .from('profiles')
            .select('name')
            .eq('id', newMessagePayload.sender_id)
            .single();

          if (error) {
            console.error('Error fetching sender profile for new message:', error.message);
          }
          
          setMessages((prevMessages) => {
            if (prevMessages.some(msg => msg.id === newMessagePayload.id)) {
              return prevMessages;
            }
            return [...prevMessages, { ...newMessagePayload, profiles: senderProfile || undefined }];
          });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [selectedConversation, currentUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || !currentUserId) return;

    setSubmitting(true);
    const { error } = await supabase.from('messages').insert({
      conversation_id: selectedConversation.id,
      sender_id: currentUserId,
      content: newMessage.trim(),
    });

    setSubmitting(false);
    if (error) {
      console.error('Error sending message:', error.message);
      // TODO: Display error to user
    } else {
      setNewMessage('');
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-100 text-red-700">
        Erro: Perfil do usuário não encontrado. Por favor, faça login novamente.
      </div>
    );
  }

  const getParticipantName = (conversation: Conversation) => {
    if (userProfile?.role === 'doctor') {
      return conversation.patient_profile?.name || 'Paciente Desconhecido';
    }
    return conversation.doctor_profile?.name || 'Médico Desconhecido';
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar for Conversations */}
      <div className="w-1/4 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <MessageSquare size={20} /> Suas Conversas
          </h2>
          <p className="text-sm text-gray-500">Logado como: {userProfile.name} ({userProfile.role})</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="p-4 text-gray-500">Nenhuma conversa encontrada.</p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`p-4 cursor-pointer hover:bg-blue-50 ${selectedConversation?.id === conv.id ? 'bg-blue-100 border-l-4 border-blue-500' : ''}`}
                onClick={() => setSelectedConversation(conv)}
              >
                <p className="font-medium text-gray-800">
                  {getParticipantName(conv)}
                </p>
                <p className="text-sm text-gray-500">Iniciada em: {new Date(conv.created_at).toLocaleDateString()}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {isVideoCallActive && selectedConversation && remoteParticipantId ? (
          <VideoCall
            conversationId={selectedConversation.id}
            recipientId={remoteParticipantId}
            onCallEnd={() => setIsVideoCallActive(false)}
          />
        ) : (
          selectedConversation ? (
            <>
              <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between shadow-sm">
                <h2 className="text-xl font-semibold text-gray-800">
                  Conversa com {getParticipantName(selectedConversation)}
                </h2>
                <button
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                  onClick={() => handleVideoCall(selectedConversation)}
                >
                  <Video size={20} /> Iniciar Chamada de Vídeo
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messagesLoading ? (
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="animate-spin text-blue-500" size={32} />
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] p-3 rounded-lg shadow-md relative ${
                          msg.sender_id === currentUserId
                            ? 'bg-blue-500 text-white rounded-br-sm'
                            : 'bg-gray-200 text-gray-800 rounded-bl-sm'
                        }`}
                      >
                        <p className="font-bold text-sm mb-1">
                          {msg.sender_id === currentUserId ? 'Você' : (msg.profiles?.name || 'Desconhecido')}
                        </p>
                        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        <p className="text-xs mt-1 text-right opacity-80">
                          {formatMessageDate(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={handleSendMessage} className="bg-white border-t border-gray-200 p-4 flex items-center gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100"
                  disabled={submitting}
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors flex items-center justify-center shadow-md"
                  disabled={submitting}
                  aria-label="Enviar mensagem"
                >
                  {submitting ? <Loader2 className="animate-spin text-white" size={20} /> : <Send size={20} />}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col justify-center items-center flex-1 text-gray-500 bg-gray-50">
              <MessageSquare size={64} className="mb-4" />
              <p className="text-lg">Selecione uma conversa para começar a conversar.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}