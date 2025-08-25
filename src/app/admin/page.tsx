import React from "react";
import AdminLayout from "@/components/Admin/AdminLayout";
import AdminDashboard from "@/components/Admin/AdminDashboard";
import { AdminAuthProvider } from "@/components/Admin/AdminAuthContext";
import AdminProtectedRoute from "@/components/Admin/AdminProtectedRoute";

export default function AdminPage() {
  return (
    <AdminAuthProvider>
      <AdminProtectedRoute>
        <AdminLayout>
          <AdminDashboard />
        </AdminLayout>
      </AdminProtectedRoute>
    </AdminAuthProvider>
  );
}
