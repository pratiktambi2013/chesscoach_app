"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Input } from "@/components/shared/ui/input";
import { roleHomePath } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [nextPath, setNextPath] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNextPath(params.get("next"));
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const payload = await response.json();

    if (!response.ok) {
      setSubmitting(false);
      setError(payload.error ?? "Login failed");
      return;
    }

    const fallback = roleHomePath(payload.user.role);

    if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
      router.replace(nextPath);
    } else {
      router.replace(fallback);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-ivory-100 to-wood-100 px-4 py-12">
      <Card className="w-full max-w-md space-y-5">
        <div>
          <CardTitle>Sign In</CardTitle>
          <CardDescription>Continue with your registered email.</CardDescription>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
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
          {error && <p className="text-sm text-red-700">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <p className="text-sm text-slateboard-600">
          New to ChessCoach?{" "}
          <Link href="/register" className="font-semibold text-wood-700 hover:text-wood-600">
            Create an account
          </Link>
        </p>
      </Card>
    </main>
  );
}
