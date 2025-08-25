"use client";

import React from "react";
import AdminLogin from "@/components/Admin/AdminLogin";
import { AdminAuthProvider } from "@/components/Admin/AdminAuthContext";

export default function AdminLoginPage() {
  return (
    <AdminAuthProvider>
      <AdminLogin />
    </AdminAuthProvider>
  );
}
