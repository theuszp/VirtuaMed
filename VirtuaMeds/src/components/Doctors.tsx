import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Stethoscope, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { doctorsList } from "./doctors.ts";

// Variantes de animação para o container dos cards
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // Atraso entre a animação de cada card
    },
  },
};

// Variantes de animação para cada card individual
const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
};

export default function Doctors() {
  const navigate = useNavigate();

  const [selectedSpecialty, setSelectedSpecialty] = useState("Todos");

  // Extrai especialidades únicas da lista de médicos e adiciona "Todos" no início
  const specialties = ["Todos", ...new Set(doctorsList.map((d) => d.specialty))];

  // Filtra os médicos com base na especialidade selecionada
  const filteredDoctors =
    selectedSpecialty === "Todos"
      ? doctorsList
      : doctorsList.filter((doctor) => doctor.specialty === selectedSpecialty);

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Nossos Médicos</h1>
        <p className="text-gray-500 mb-8">Encontre o profissional ideal para você.</p>

        {/* Controles de Filtro */}
        <div className="flex flex-wrap gap-3 mb-8">
          {specialties.map((specialty) => (
            <button
              key={specialty}
              onClick={() => setSelectedSpecialty(specialty)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ${
                selectedSpecialty === specialty
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600"
              }`}
            >
              {specialty}
            </button>
          ))}
        </div>

        <motion.div
          key={selectedSpecialty} // Adicionar a key força a re-animação ao filtrar
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredDoctors.map((doctor) => (
            <motion.div
              key={doctor.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300"
              variants={itemVariants}
            >
              <div className="p-6 flex flex-col items-center text-center">
                <img src={doctor.imageUrl} alt={doctor.name} className="w-28 h-28 rounded-full object-cover mb-4 border-4 border-blue-100" />
                <h3 className="text-xl font-bold text-gray-900">{doctor.name}</h3>
                <div className="flex items-center gap-2 text-blue-600 my-2">
                  <Stethoscope className="w-4 h-4" />
                  <p className="text-sm font-medium">{doctor.specialty}</p>
                </div>
                <button 
                  onClick={() => navigate(`/appointments?doctorId=${doctor.id}`)} 
                  className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Calendar className="w-4 h-4" /> Agendar
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}