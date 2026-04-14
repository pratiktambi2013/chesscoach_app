"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Input } from "@/components/shared/ui/input";
import { Select } from "@/components/shared/ui/select";
import { roleHomePath, type UserRole } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, role }),
    });

    const payload = await response.json();

    if (!response.ok) {
      setSubmitting(false);
      setError(payload.error ?? "Registration failed");
      return;
    }

    router.replace(roleHomePath(payload.user.role));
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-ivory-100 to-wood-100 px-4 py-12">
      <Card className="w-full max-w-md space-y-5">
        <div>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Set your role and start using ChessCoach.</CardDescription>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slateboard-700">Name</label>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" required />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slateboard-700">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slateboard-700">Role</label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as UserRole)}
              options={[
                { value: "STUDENT", label: "Student" },
                { value: "COACH", label: "Coach" },
              ]}
            />
          </div>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating account..." : "Create Account"}
          </Button>
        </form>
        <p className="text-sm text-slateboard-600">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-wood-700 hover:text-wood-600">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}