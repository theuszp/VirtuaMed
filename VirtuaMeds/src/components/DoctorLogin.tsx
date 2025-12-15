import React, { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useUser } from "../contexts/UserContext"; // Import useUser
import "./login.css";

export default function DoctorLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { fetchUserProfile } = useUser(); // Get fetchUserProfile from context

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        throw signInError;
      }
      
      if (data.user) {
        // Fetch the user profile to get the role
        const userProfile = await fetchUserProfile(data.user.id);
        if (userProfile) {
          if (userProfile.role === 'doctor') {
            navigate("/doctor/dashboard");
          } else {
            // If logged in user is not a doctor, redirect to patient dashboard or home
            navigate("/dashboard");
          }
        } else {
          console.error("Doctor profile not found after login.");
          navigate("/"); // Fallback to home
        }
      }
    } catch (err: any) {
      setError(err.message);
      console.error("Doctor Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 login-page">
      <div className="w-full max-w-sm bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-center text-text-primary mb-2">
          Acesso do Profissional
        </h2>
        <p className="text-center text-text-secondary mb-6">
          Entre com seu email e senha
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-transparent"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-transparent"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button 
            type="submit" 
            className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors font-semibold"
            disabled={loading}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <div className="text-center mt-4">
          <Link to="/doctor/register" className="text-sm text-primary hover:underline">
            Não tem uma conta? Cadastre-se
          </Link>
        </div>
        <div className="text-center mt-6">
          <Link to="/login" className="text-sm text-primary hover:underline">
            É um paciente? Acesse aqui.
          </Link>
        </div>
      </div>
    </div>
  );
}