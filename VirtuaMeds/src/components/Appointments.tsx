import { useState, useEffect } from "react";
import { X, Plus } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { doctorsList } from "./doctors.ts";
import { useUser } from "../contexts/UserContext";

interface Consulta {
  id: number;
  paciente: string;
  medico: string;
  data: string;
  hora: string;
  status: "Confirmada" | "Pendente" | "Cancelada";
}

export default function Appointments() {
  const { user } = useUser();
  // Em uma aplicação real, estes dados viriam de uma API
  const [consultas, setConsultas] = useState<Consulta[]>([
    {
      id: 1,
      paciente: "Matheus Souza",
      medico: "Dr. João Silva",
      data: "2025-11-12",
      hora: "09:00",
      status: "Confirmada",
    },
    {
      id: 2,
      paciente: "Matheus Souza",
      medico: "Dra. Ana Pereira",
      data: "2025-11-15",
      hora: "14:30",
      status: "Pendente",
    },
  ]);

  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get("doctorId");

  const [novaConsulta, setNovaConsulta] = useState({
    medico: "",
    data: "",
    hora: "",
  });

  useEffect(() => {
    if (preselectedDoctorId) {
      const doctor = doctorsList.find(d => d.id === parseInt(preselectedDoctorId));
      if (doctor) {
        setNovaConsulta(prevState => ({ ...prevState, medico: doctor.name }));
      }
    }
  }, [preselectedDoctorId]);


  const [nextId, setNextId] = useState(3);

  function adicionarConsulta() {
    if (!novaConsulta.medico || !novaConsulta.data || !novaConsulta.hora) return;

    setConsultas([
      ...consultas,
      {
        id: nextId,
        paciente: user?.name || "Nome Desconhecido",
        medico: novaConsulta.medico,
        data: novaConsulta.data,
        hora: novaConsulta.hora,
        status: "Pendente",
      },
    ]);
    setNextId(nextId + 1);

    setNovaConsulta({ medico: "", data: "", hora: "" });
  }

  function cancelarConsulta(id: number) {
    setConsultas(consultas.map(c => c.id === id ? { ...c, status: 'Cancelada' } : c));
  }

  const getStatusBadge = (status: Consulta["status"]) => {
    const baseClasses = "inline-flex items-center px-3 py-1 text-xs font-medium rounded-full text-white";
    switch (status) {
      case "Confirmada": return `${baseClasses} bg-green-500`;
      case "Pendente": return `${baseClasses} bg-yellow-500`;
      case "Cancelada": return `${baseClasses} bg-red-500`;
      default: return `${baseClasses} bg-gray-400`;
    }
  };

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-text-primary mb-6">Novo Agendamento</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="flex-grow">
              <label className="block text-sm font-medium text-text-secondary mb-1">Médico</label>
              <select
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition-all duration-200"
                value={novaConsulta.medico}
                onChange={(e) =>
                  setNovaConsulta({ ...novaConsulta, medico: e.target.value })
                }
              >
                <option value="" disabled>Selecione um Médico</option>
                {doctorsList && doctorsList.map((doctor) => (
                  <option key={doctor.id} value={doctor.name}>
                    {doctor.name} - {doctor.specialty}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-grow">
              <label className="block text-sm font-medium text-text-secondary mb-1">Data</label>
              <input
                type="date"
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition-all duration-200"
                min={new Date().toISOString().split("T")[0]}
                value={novaConsulta.data}
                onChange={(e) =>
                  setNovaConsulta({ ...novaConsulta, data: e.target.value })
                }
              />
            </div>
            <div className="flex-grow">
              <label className="block text-sm font-medium text-text-secondary mb-1">Hora</label>
              <input
                type="time"
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition-all duration-200"
                value={novaConsulta.hora}
                onChange={(e) =>
                  setNovaConsulta({ ...novaConsulta, hora: e.target.value })
                }
              />
            </div>
            <button
              onClick={adicionarConsulta}
              className="w-full lg:w-auto bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Plus size={18} />
              Agendar
            </button>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-text-primary mb-6">Minhas Consultas</h2>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-background">
                <tr>
                  <th scope="col" className="p-4 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Médico</th>
                  <th scope="col" className="p-4 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Data</th>
                  <th scope="col" className="p-4 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Hora</th>
                  <th scope="col" className="p-4 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                  <th scope="col" className="p-4 text-center text-xs font-semibold text-text-secondary uppercase tracking-wider">Ação</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {consultas.length > 0 ? (
                  consultas.map((c) => (
                    <tr key={c.id} className="hover:bg-background cursor-pointer transition-colors">
                      <td className="p-4 whitespace-nowrap text-sm font-medium text-text-primary">{c.medico}</td>
                      <td className="p-4 whitespace-nowrap text-sm text-text-secondary">{new Date(c.data + 'T00:00:00').toLocaleDateString()}</td>
                      <td className="p-4 whitespace-nowrap text-sm text-text-secondary">{c.hora}</td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={getStatusBadge(c.status)}>
                          {c.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {c.status !== 'Cancelada' && (
                          <button onClick={() => cancelarConsulta(c.id)} className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-full hover:bg-gray-200">
                            <X size={20} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center p-6 text-text-secondary text-lg">
                      <p className="mb-2">Você ainda não possui nenhuma consulta agendada.</p>
                      <p className="text-sm">Que tal agendar uma agora?</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

