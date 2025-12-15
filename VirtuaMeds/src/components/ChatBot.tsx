import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Message {
  id: number;
  text: string | React.ReactNode;
  sender: "user" | "bot";
}

export default function ChatBot() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Olá! Sou o VirtuaBot, seu assistente médico virtual. Como posso te ajudar hoje?",
      sender: "bot",
    },
    {
      id: 2,
      text: <BotOptions />,
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleOptionClick(option: string, text: string) {
    const userMessage: Message = { id: Date.now(), text, sender: "user" };
    let botResponse: Message;

    switch (option) {
      case "schedule":
        botResponse = { id: Date.now() + 1, text: "Ótima escolha! Estou te redirecionando para a página de agendamentos.", sender: "bot" };
        setTimeout(() => navigate("/appointments"), 2000);
        break;
      case "doctors":
        botResponse = { id: Date.now() + 1, text: "Claro! Vou te mostrar nossa lista de médicos especialistas.", sender: "bot" };
        setTimeout(() => navigate("/doctors"), 2000);
        break;
      case "symptoms":
        botResponse = { id: Date.now() + 1, text: "Por favor, descreva seus sintomas. Lembre-se: esta é uma pré-análise e não substitui uma consulta médica.", sender: "bot" };
        break;
      default:
        botResponse = { id: Date.now() + 1, text: "Não entendi essa opção.", sender: "bot" };
    }
    setMessages((prev) => [...prev.filter(m => typeof m.text !== 'function'), userMessage, botResponse]);
  }

  function BotOptions() {
    return (
      <div className="flex flex-col sm:flex-row gap-2 mt-2">
        <button onClick={() => handleOptionClick('schedule', 'Quero agendar uma consulta')} className="px-5 py-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 shadow-md transition-all duration-300">Agendar Consulta</button>
        <button onClick={() => handleOptionClick('doctors', 'Quero ver os médicos')} className="px-5 py-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 shadow-md transition-all duration-300">Ver Médicos</button>
        <button onClick={() => handleOptionClick('symptoms', 'Estou com alguns sintomas')} className="px-5 py-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 shadow-md transition-all duration-300">Analisar Sintomas</button>
      </div>
    );
  }

  function sendMessage() {
    if (!input.trim()) return;
    const userMessage: Message = { id: Date.now(), text: input, sender: "user" };
    const botResponse: Message = {
      id: Date.now() + 1,
      text: "Entendido. Um de nossos especialistas analisará sua mensagem. Para questões urgentes, por favor, procure um médico. Gostaria de mais alguma ajuda?",
      sender: "bot",
    };
    const optionsMessage: Message = { id: Date.now() + 2, text: <BotOptions />, sender: "bot" };
    setMessages((prev) => [...prev.filter(m => typeof m.text !== 'function'), userMessage, botResponse, optionsMessage]);
    setInput("");
  }

  return (
    <div className="relative min-h-screen flex items-center">
      <div className="absolute inset-0 bg-gradient-to-r from-white via-blue-200 to-blue-300" />
      <div className="relative container mx-auto px-6 lg:px-8 z-10 flex items-center justify-center">
        <div className="w-full max-w-2xl h-[80vh] flex flex-col bg-white rounded-2xl shadow-2xl">
        <div className="bg-gradient-to-r from-blue-700 to-blue-500 text-white p-4 font-semibold flex items-center gap-3 rounded-t-2xl">
          <Bot /> VirtuaBot - Assistente Médico
        </div>
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex items-end gap-2 ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
              {m.sender === "bot" && <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0"><Bot size={20} /></div>}
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${m.sender === "user" ? "bg-blue-600 text-white rounded-br-none shadow-sm" : "bg-gray-100 text-gray-800 rounded-bl-none shadow-sm"}`}>
                {m.text}
              </div>
              {m.sender === "user" && <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center flex-shrink-0"><User size={20} /></div>}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <div className="p-3 bg-gray-50 border-t flex gap-2 rounded-b-2xl">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            className="flex-1 border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            placeholder="Digite sua mensagem..."
          />
          <button onClick={sendMessage} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center shadow-md hover:shadow-lg">
            <Send size={20} />
          </button>
        </div>
              </div>
            </div>
          </div>
        );
      }