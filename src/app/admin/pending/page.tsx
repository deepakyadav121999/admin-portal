import React from "react";
import AdminLayout from "@/components/Admin/AdminLayout";
import PendingVerification from "@/components/Admin/PendingVerification";
import { AdminAuthProvider } from "@/components/Admin/AdminAuthContext";
import AdminProtectedRoute from "@/components/Admin/AdminProtectedRoute";

export default function PendingPage() {
  return (
    <AdminAuthProvider>
      <AdminProtectedRoute>
        <AdminLayout>
          <PendingVerification />
        </AdminLayout>
      </AdminProtectedRoute>
    </AdminAuthProvider>
  );
}
