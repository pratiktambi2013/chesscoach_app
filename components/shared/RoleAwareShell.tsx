"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/shared/AppShell";
import { coachNavItems, studentNavItems } from "@/components/shared/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function RoleAwareShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory-50 text-slateboard-700">
        Loading workspace...
      </div>
    );
  }

  const navItems = user.role === "COACH" ? coachNavItems : studentNavItems;
  const title = user.role === "COACH" ? "Coach Console" : "Student Hub";
  const roleLabel = user.role === "COACH" ? "Coach Workspace" : "Student Workspace";

  return (
    <AppShell title={title} roleLabel={roleLabel} navItems={navItems}>
      {children}
    </AppShell>
  );
}