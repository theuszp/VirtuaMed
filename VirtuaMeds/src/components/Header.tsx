import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Calendar, MessageSquare, User as UserIcon, Activity, Stethoscope } from 'lucide-react';

// Adicionando tipos para o usuário para segurança e clareza
type Patient = { name: string; [key: string]: any };
type Doctor = { name: string; [key: string]: any };
type User = Patient | Doctor | null;

interface HeaderProps {
  user: User;
  onLogin: () => void;
  onLogout: () => void;
}

export default function Header({ user, onLogin, onLogout }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { id: 'home', label: 'Início', icon: Activity },
    { id: 'appointments', label: 'Consultas', icon: Calendar },
    { id: 'doctors', label: 'Médicos', icon: Stethoscope },
    { id: 'chat', label: 'Chat Bot', icon: MessageSquare },
    { id: 'dashboard', label: 'Minha Área', icon: UserIcon },
  ];

  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="bg-blue-600 rounded-lg p-2">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <h1 className="ml-3 text-xl font-bold text-gray-900">VirtuaMed</h1>
          </div>

          <nav className="hidden md:flex space-x-8">
            {menuItems.map((item) => {
              const Icon = item.icon;
              // A rota para o dashboard depende do tipo de usuário
              const to = item.id === 'dashboard' && user?.role === 'doctor' ? '/doctor/dashboard' : `/${item.id}`;
              return (
                <NavLink
                  key={item.id}
                  to={to === '/home' ? '/' : to}
                  className={({ isActive }) =>
                    `flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 rounded-full p-2">
                  <UserIcon className="h-5 w-5 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">{user.name}</span>
                <button
                  onClick={onLogout}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Sair
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Entrar
              </button>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-400 hover:text-gray-500"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const to = item.id === 'dashboard' && user?.role === 'doctor' ? '/doctor/dashboard' : `/${item.id}`;
                return (
                  <NavLink
                    key={item.id}
                    to={to === '/home' ? '/' : to}
                    onClick={() => setIsMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 w-full px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`
                    }
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-4 pt-4 border-t border-gray-200">
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 rounded-full p-2">
                      <UserIcon className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-base font-medium text-gray-700">{user.name}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Sair
                  </button>
                </div>
              ) : (
                <button
                  onClick={onLogin}
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-base font-medium hover:bg-blue-700 transition-colors"
                >
                  Entrar
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
