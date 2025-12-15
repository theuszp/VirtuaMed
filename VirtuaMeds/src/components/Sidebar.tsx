import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogIn, LogOut, Home, Calendar, Stethoscope, MessageSquare, User, Users, Settings } from "lucide-react"; // Import Settings icon
import { UserProfile } from "../contexts/UserContext"; // Import UserProfile from UserContext

const patientLinks = [
  { path: "/", label: "Início", icon: Home },
  { path: "/dashboard", label: "Minha Área", icon: User },
  { path: "/appointments", label: "Consultas", icon: Calendar },
  { path: "/doctors", label: "Médicos", icon: Stethoscope },
  { path: "/chat", label: "Chat com IA", icon: MessageSquare },
  { path: "/patient/doctor-chat", label: "Chat com Médicos", icon: MessageSquare },
];

const doctorLinks = [
  { path: "/", label: "Início", icon: Home },
  { path: "/doctor/dashboard", label: "Meu Painel", icon: User },
  { path: "/doctor/agenda", label: "Minha Agenda", icon: Calendar },
  { path: "/doctor/patients", label: "Meus Pacientes", icon: Users },
  { path: "/doctor/chat", label: "Chat", icon: MessageSquare },
];

interface SidebarProps {
  user: UserProfile | null; // Use UserProfile from context
  onLogout: () => void;
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Determine which set of links to use based on user role
  const links = user?.role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <aside
      className={
        // fixed so it overlays page; small default width, expands on hover
        "fixed left-0 top-0 h-screen w-20 hover:w-56 group z-50 bg-white/90 backdrop-blur-sm border-r border-gray-100 transition-all duration-300 overflow-hidden"
      }
      aria-label="Sidebar"
    >
      <div className="flex flex-col items-center px-2 py-6 gap-4 h-full">
        <div className="w-full flex items-center justify-center">
          {/* Alternativa para o logo para evitar erros caso a imagem não exista */}
          <img src="/logo.png" alt="VirtuaMeds Logo" className="w-12 h-12 object-contain" />
        </div>

        <nav className="w-full mt-6 flex flex-col gap-2">
          {links.map((l) => (
            <Link
              key={l.path}
              to={l.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                pathname === l.path
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
              }`}
              onClick={() => {
                // when clicked we keep overlay behavior; no extra actions needed
              }}
            >
              <l.icon className="w-6 h-6 flex-shrink-0" />

              <span className="opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">
                {l.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto w-full px-4 pb-6">
          {user ? (
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 text-sm px-3 py-2 rounded-md bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              <span className="opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">Sair</span>
            </button>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="w-full flex items-center justify-center gap-2 text-sm px-3 py-2 rounded-md bg-white border border-gray-200 hover:bg-gray-50"
            >
              <LogIn className="h-4 w-4" />
              <span className="opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">Entrar</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
