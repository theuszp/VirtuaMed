import { Routes, Route, useNavigate, Outlet } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./components/Home";
import Dashboard from "./components/Dashboard";
import Appointments from "./components/Appointments";
import Doctors from "./components/Doctors.tsx";
import DoctorDetails from "./components/DoctorDetails";
import Login from "./components/Login";
import DoctorLogin from "./components/DoctorLogin";
import Register from "./components/Register";
import DoctorRegister from "./components/DoctorRegister";
import DoctorDashboard from "./components/DoctorDashboard";
import ChatBot from "./components/ChatBot";
import DoctorAgenda from "./components/DoctorAgenda";
import DoctorPatients from "./components/DoctorPatients";
import DoctorChat from "./components/DoctorChat";
import NotFound from "./components/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
// import Profile from "./components/Profile"; // Removed import for Profile component
import { UserProvider, useUser } from "./contexts/UserContext";
import { supabase } from "./supabaseClient"; // Import supabase for logout

function AppContent() {
  const { user, supabaseUser, loading } = useUser(); // Get user, supabaseUser, and loading from context
  const navigate = useNavigate();

  // New handleLogout using Supabase signOut
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Error logging out:", error.message);
    }
    else {
      navigate("/"); // Redirect to home after logout
    }
  };

  // Show a loading indicator while user and profile are being fetched
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Carregando usuário...</p>
      </div>
    );
  }

  // Pass user and handleLogout from context to Layout
  return (
    <Routes>
      <Route path="/login" element={<Login />} /> {/* Login components manage their own authentication */}
      <Route path="/register" element={<Register />} />
      <Route path="/doctor/login" element={<DoctorLogin />} /> {/* Login components manage their own authentication */}
      <Route path="/doctor/register" element={<DoctorRegister />} />

      <Route element={<Layout user={user} onLogout={handleLogout}><Outlet /></Layout>}>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorDetails />} />
        <Route path="/chat" element={<ChatBot />} /> {/* AI Chat for patients */}
        
        {/* Protected Patient Routes */}
        <Route 
          element={<ProtectedRoute requiredRole="patient" />} 
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/patient/doctor-chat" element={<DoctorChat />} /> {/* Patient-Doctor Chat */}
          {/* <Route path="/profile" element={<Profile />} /> Removed Profile Page route */}
        </Route>

        <Route 
          element={<ProtectedRoute requiredRole="doctor" />}
        >
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/agenda" element={<DoctorAgenda />} />
          <Route path="/doctor/patients" element={<DoctorPatients />} />
          <Route path="/doctor/chat" element={<DoctorChat />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
export default function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}
