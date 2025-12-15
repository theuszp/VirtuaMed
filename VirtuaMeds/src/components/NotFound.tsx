import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
      <h1 className="text-6xl font-bold text-blue-600">404</h1>
      <h2 className="text-2xl font-bold text-gray-800 mt-4">Página não encontrada</h2>
      <p className="text-gray-500 mt-2">A página que você está procurando não existe ou foi movida.</p>
      <Link to="/" className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
        Voltar para a Home
      </Link>
    </div>
  );
}