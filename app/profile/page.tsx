"use client";

import { useEffect, useState } from "react";
import RoleAwareShell from "@/components/shared/RoleAwareShell";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Input } from "@/components/shared/ui/input";

interface Profile {
  id: number;
  name: string;
  email: string;
  role: "COACH" | "STUDENT";
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/shared/profile", { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const payload = await response.json();
      setProfile(payload.user);
      setName(payload.user.name);
    };

    void load();
  }, []);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("Saving...");

    const response = await fetch("/api/shared/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      setStatus("Unable to save profile.");
      return;
    }

    const payload = await response.json();
    setProfile(payload.user);
    setStatus("Profile updated.");
  };

  return (
    <RoleAwareShell>
      <Card className="max-w-2xl space-y-6">
        <div>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Manage your account details.</CardDescription>
        </div>

        {!profile ? (
          <p className="text-sm text-slateboard-700">Loading profile...</p>
        ) : (
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slateboard-700">Name</label>
              <Input value={name} onChange={(event) => setName(event.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slateboard-700">Email</label>
              <Input value={profile.email} disabled />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slateboard-700">Role</label>
              <Input value={profile.role} disabled />
            </div>
            <Button type="submit">Save Changes</Button>
            {status && <p className="text-sm text-slateboard-700">{status}</p>}
          </form>
        )}
      </Card>
    </RoleAwareShell>
  );
}