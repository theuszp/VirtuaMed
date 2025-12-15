import React from 'react';
import { useUser } from '../contexts/UserContext';
import { Loader2, User, Mail, Briefcase } from 'lucide-react';

export default function Profile() {
  const { user, loading, profileLoading } = useUser();

  if (loading || profileLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-100 text-red-700">
        Erro: Nenhum perfil de usuário encontrado. Por favor, faça login novamente.
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 sm:p-10 bg-gray-100">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Meu Perfil</h1>

        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Nome Completo</p>
              <p className="text-lg font-semibold text-gray-800">{user.name}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-100 rounded-full">
              <Mail className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-lg font-semibold text-gray-800">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <Briefcase className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Tipo de Usuário</p>
              <p className="text-lg font-semibold text-gray-800">
                {user.role === 'patient' ? 'Paciente' : 'Médico'}
              </p>
            </div>
          </div>

          {user.role === 'doctor' && user.crm && (
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <Briefcase className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">CRM</p>
                <p className="text-lg font-semibold text-gray-800">{user.crm}</p>
              </div>
            </div>
          )}
        </div>
        
        {/* You can add an edit button here if editing functionality is desired */}
        {/* <div className="mt-8 pt-4 border-t text-right">
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Editar Perfil
          </button>
        </div> */}
      </div>
    </div>
  );
}
