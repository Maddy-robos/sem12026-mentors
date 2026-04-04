"use client";

import { useState, useEffect } from "react";
import AdminLogin from "@/components/AdminLogin";
import AdminDashboard from "@/components/AdminDashboard";

export default function AdminPage() {
  const [password, setPassword] = useState<string | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("admin_password");
    if (saved) setPassword(saved);
  }, []);

  function handleLogin(pw: string) {
    sessionStorage.setItem("admin_password", pw);
    setPassword(pw);
  }

  if (!password) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return <AdminDashboard password={password} />;
}
