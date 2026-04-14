"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/lib/types";
import { roleHomePath } from "@/lib/types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: UserRole;
}

export default function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (allowedRole && user.role !== allowedRole) {
      const destination = roleHomePath(user.role);
      if (user.role === "STUDENT" && allowedRole === "COACH") {
        console.warn(
          `[SECURITY][ANTI_IMPERSONATION] userId=${user.id} role=${user.role} attempted client route for ${allowedRole}. Redirecting to ${destination}`
        );
      }
      router.replace(destination);
    }
  }, [allowedRole, loading, router, user]);

  if (loading || !user || (allowedRole && user.role !== allowedRole)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-slateboard-700">
        Checking access...
      </div>
    );
  }

  return <>{children}</>;
}