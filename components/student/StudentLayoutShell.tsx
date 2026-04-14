"use client";

import AppShell from "@/components/shared/AppShell";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import { studentNavItems } from "@/components/shared/navigation";

export default function StudentLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRole="STUDENT">
      <AppShell title="Student Hub" roleLabel="Student Workspace" navItems={studentNavItems}>
        {children}
      </AppShell>
    </ProtectedRoute>
  );
}