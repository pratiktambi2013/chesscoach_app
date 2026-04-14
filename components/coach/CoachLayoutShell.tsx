"use client";

import AppShell from "@/components/shared/AppShell";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import { coachNavItems } from "@/components/shared/navigation";

export default function CoachLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRole="COACH">
      <AppShell title="Coach Console" roleLabel="Coach Workspace" navItems={coachNavItems}>
        {children}
      </AppShell>
    </ProtectedRoute>
  );
}