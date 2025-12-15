import { useParams, useNavigate } from "react-router-dom";
import { Stethoscope, Calendar, GraduationCap, Languages, ArrowLeft } from "lucide-react";
import { doctorsList } from "./doctors.ts";

export default function DoctorDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const doctorId = id ? parseInt(id, 10) : NaN;
  const doctor = !isNaN(doctorId) ? doctorsList.find((d) => d.id === doctorId) : undefined;

  if (!id || !doctor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
        <h2 className="text-2xl font-bold text-red-600">Médico não encontrado</h2>
        <p className="text-gray-500 mt-2">O perfil que você está tentando acessar não existe.</p>
        <button onClick={() => navigate('/doctors')} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Voltar para a lista de médicos
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 font-medium">
          <ArrowLeft size={18} />
          Voltar
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-8 md:flex md:gap-8">
            <div className="md:w-1/3 text-center md:text-left">
              <img src={doctor.imageUrl} alt={doctor.name} className="w-40 h-40 rounded-full object-cover mx-auto md:mx-0 border-4 border-blue-200" />
              <h1 className="text-3xl font-bold text-gray-900 mt-4">{doctor.name}</h1>
              <div className="flex items-center justify-center md:justify-start gap-2 text-blue-600 my-2">
                <Stethoscope className="w-5 h-5" />
                <p className="text-lg font-medium">{doctor.specialty}</p>
              </div>
              <button 
                onClick={() => navigate('/appointments', { state: { prefilledDoctor: doctor.name } })} 
                className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                <Calendar className="w-5 h-5" /> Agendar Consulta
              </button>
            </div>

            <div className="md:w-2/3 mt-8 md:mt-0">
              <h2 className="text-2xl font-bold text-gray-800 border-b pb-2 mb-4">Sobre</h2>
              <p className="text-gray-600 leading-relaxed">{doctor.bio}</p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-50 p-2 rounded-full">
                    <GraduationCap className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Formação</h3>
                    <p className="text-gray-600">{doctor.education}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-blue-50 p-2 rounded-full">
                    <Languages className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Idiomas</h3>
                    <p className="text-gray-600">{doctor.languages.join(', ')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}