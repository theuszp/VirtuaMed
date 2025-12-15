import { Users, FileText } from "lucide-react";

// Em uma aplicação real, estes dados viriam de uma API
const patients = [
  { id: 1, name: "Matheus Souza", lastAppointment: "2023-10-26", medicalHistory: "Hipertensão" },
  { id: 2, name: "Maria Oliveira", lastAppointment: "2023-10-25", medicalHistory: "Diabetes Tipo 2" },
  { id: 3, name: "Carlos Andrade", lastAppointment: "2023-10-24", medicalHistory: "Asma" },
  { id: 4, name: "Fernanda Lima", lastAppointment: "2023-10-23", medicalHistory: "Enxaqueca Crônica" },
  { id: 5, name: "Ricardo Mendes", lastAppointment: "2023-10-22", medicalHistory: "N/A" },
];

export default function DoctorPatients() {
  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Users className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-text-primary">Meus Pacientes</h1>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="p-4 text-sm font-semibold text-text-secondary">Nome</th>
                  <th className="p-4 text-sm font-semibold text-text-secondary">Última Consulta</th>
                  <th className="p-4 text-sm font-semibold text-text-secondary">Histórico Relevante</th>
                  <th className="p-4 text-sm font-semibold text-text-secondary">Ações</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr key={patient.id} className="border-b border-gray-100 hover:bg-background">
                    <td className="p-4 font-medium text-text-primary">{patient.name}</td>
                    <td className="p-4 text-text-secondary">{patient.lastAppointment}</td>
                    <td className="p-4 text-text-secondary">{patient.medicalHistory}</td>
                    <td className="p-4">
                      <button className="flex items-center gap-2 text-sm text-primary hover:underline">
                        <FileText className="w-4 h-4" />
                        Ver Prontuário
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
