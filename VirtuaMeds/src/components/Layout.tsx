import React, { ReactNode } from "react";
import Sidebar from "./Sidebar";
import { User } from "../contexts/UserContext";

interface LayoutProps {
  user: User;
  onLogout: () => void;
  children: ReactNode;
}

export default function Layout({ user, onLogout, children }: LayoutProps) {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Sidebar user={user} onLogout={onLogout} />
      {/* main não deve ter margin-left fixa: sidebar é overlay */}
      <main className="relative z-10 min-h-screen">
        {children}
      </main>
    </div>
  );
}
