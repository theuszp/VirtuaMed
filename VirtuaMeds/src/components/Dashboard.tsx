import { Calendar, Stethoscope, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function Dashboard() {
  const { user } = useUser();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Painel do Paciente</h1>
          <p className="text-text-secondary">Olá, {user?.name ?? "Paciente"} 👋! O que faremos hoje?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <button
            onClick={() => navigate("/doctors")}
            className="group bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-primary/20 hover:-translate-y-2 transition-all"
          >
            <div className="bg-secondary-light text-secondary-dark rounded-lg p-3 w-min mb-4">
              <Stethoscope className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Ver Médicos</h3>
            <p className="text-text-secondary text-sm mt-1">Consulte a lista de profissionais.</p>
          </button>

          <button
            onClick={() => navigate("/appointments")}
            className="group bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-primary/20 hover:-translate-y-2 transition-all"
          >
            <div className="bg-accent-light text-accent-dark rounded-lg p-3 w-min mb-4">
              <Calendar className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Minhas Consultas</h3>
            <p className="text-text-secondary text-sm mt-1">Veja e marque novos agendamentos.</p>
          </button>

          <button
            onClick={() => navigate("/chat")}
            className="group bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-primary/20 hover:-translate-y-2 transition-all"
          >
            <div className="bg-primary-light text-primary-dark rounded-lg p-3 w-min mb-4">
              <MessageSquare className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Chat com VirtuaBot</h3>
            <p className="text-text-secondary text-sm mt-1">Tire dúvidas com nosso assistente.</p>
          </button>
          
          <button
            onClick={() => navigate("/patient/doctor-chat")} // Link to DoctorChat
            className="group bg-white p-6 rounded-2xl shadow-lg text-left hover:shadow-primary/20 hover:-translate-y-2 transition-all"
          >
            <div className="bg-green-100 text-green-700 rounded-lg p-3 w-min mb-4">
              <MessageSquare className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Chat com Médicos</h3>
            <p className="text-text-secondary text-sm mt-1">Converse com seus médicos.</p>
          </button>
        </div>
      </div>
    </div>
  );
}

