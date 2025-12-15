import { Calendar, Clock } from "lucide-react";

// Em uma aplicação real, estes dados viriam de uma API
const upcomingAppointments = [
  { time: "09:00", patient: "Matheus Souza", status: "Confirmada" },
  { time: "10:00", patient: "Maria Oliveira", status: "Confirmada" },
  { time: "11:30", patient: "Carlos Andrade", status: "Pendente" },
  { time: "14:00", patient: "Fernanda Lima", status: "Confirmada" },
  { time: "15:00", patient: "Ricardo Mendes", status: "Cancelada" },
  { time: "16:30", patient: "Juliana Alves", status: "Confirmada" },
];

export default function DoctorAgenda() {
  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Calendar className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-text-primary">Minha Agenda</h1>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-text-primary mb-6">Próximas Consultas</h2>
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
                  apt.status === 'Confirmada' ? 'bg-green-100 text-green-700' :
                  apt.status === 'Pendente' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
