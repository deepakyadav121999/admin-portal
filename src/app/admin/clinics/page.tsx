import React from "react";
import AdminLayout from "@/components/Admin/AdminLayout";
import RegisteredClinics from "@/components/Admin/RegisteredClinics";
import { AdminAuthProvider } from "@/components/Admin/AdminAuthContext";
import AdminProtectedRoute from "@/components/Admin/AdminProtectedRoute";

export default function ClinicsPage() {
  return (
    <AdminAuthProvider>
      <AdminProtectedRoute>
        <AdminLayout>
          <RegisteredClinics />
        </AdminLayout>
      </AdminProtectedRoute>
    </AdminAuthProvider>
  );
}
