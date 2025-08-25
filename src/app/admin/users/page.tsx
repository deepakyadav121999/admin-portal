import React from "react";
import AdminLayout from "@/components/Admin/AdminLayout";
import RegisteredUsers from "@/components/Admin/RegisteredUsers";
import { AdminAuthProvider } from "@/components/Admin/AdminAuthContext";
import AdminProtectedRoute from "@/components/Admin/AdminProtectedRoute";

export default function UsersPage() {
  return (
    <AdminAuthProvider>
      <AdminProtectedRoute>
        <AdminLayout>
          <RegisteredUsers />
        </AdminLayout>
      </AdminProtectedRoute>
    </AdminAuthProvider>
  );
}
