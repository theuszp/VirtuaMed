import { Calendar, Users, Clock } from "lucide-react";
import { useUser } from "../contexts/UserContext";

// Em uma aplicação real, estes dados viriam de uma API
const upcomingAppointments = [
  { time: "09:00", patient: "Matheus Souza", status: "Confirmada" },
  { time: "10:00", patient: "Maria Oliveira", status: "Confirmada" },
  { time: "11:30", patient: "Carlos Andrade", status: "Pendente" },
];

export default function DoctorDashboard() {
  const { user } = useUser();
  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Painel do Médico</h1>
          <p className="text-text-secondary">Bem-vindo(a) de volta, {user?.name}!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Coluna da Agenda */}
          <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold text-text-primary">Agenda de Hoje</h2>
            </div>
            <div className="space-y-4">
              {upcomingAppointments.map((apt, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-background border border-gray-200">
                  <div className="flex items-center gap-4">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-semibold text-text-primary">{apt.patient}</p>
                      <p className="text-sm text-text-secondary">{apt.time}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    apt.status === 'Confirmada' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {apt.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Coluna de Ações Rápidas */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-text-primary mb-6">Ações Rápidas</h2>
            <div className="space-y-4">
              <button className="w-full flex items-center gap-3 p-4 rounded-lg bg-primary-light hover:bg-primary text-primary-dark font-semibold transition-colors">
                <Calendar className="w-5 h-5" />
                <span>Ver Agenda Completa</span>
              </button>
              <button className="w-full flex items-center gap-3 p-4 rounded-lg bg-primary-light hover:bg-primary text-primary-dark font-semibold transition-colors">
                <Users className="w-5 h-5" />
                <span>Meus Pacientes</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}