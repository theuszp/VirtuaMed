import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div
      className="relative min-h-screen flex items-center"
    >
      {/* Fundo com gradiente como alternativa para a imagem */}
      <div className="absolute inset-0 bg-gradient-to-r from-white via-blue-200 to-blue-300" />

      <div className="relative container mx-auto px-6 lg:px-8 z-10">
        <motion.div
          className="max-w-xl"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}>
            Sua saúde, <span className="text-blue-600">conectada</span>.
          </h1>

          <p className="mt-4 text-lg text-gray-600">
            A VirtuaMed une tecnologia e cuidado humanizado para conectar você aos melhores profissionais de saúde, onde quer que você esteja.
          </p>
          <p className="mt-4 text-lg text-gray-600">
            Com a VirtuaMed, você tem acesso a teleconsultas, agendamento facilitado e um histórico de saúde integrado, tudo na palma da sua mão. Cuidar da sua saúde nunca foi tão simples e acessível.
          </p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          >
            <button
              onClick={() => navigate("/appointments")}
              className="group flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-blue-800 text-white font-semibold shadow-xl hover:shadow-blue-500 hover:bg-blue-900 transition-all duration-300"
              style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}
            >
              Agendar Consulta
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
