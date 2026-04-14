"use client";

import { useEffect, useState } from "react";
import RoleAwareShell from "@/components/shared/RoleAwareShell";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Select } from "@/components/shared/ui/select";

interface SettingsState {
  boardTheme: "CLASSIC" | "TOURNAMENT";
  notifications: boolean;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>({ boardTheme: "CLASSIC", notifications: true });
  const [status, setStatus] = useState("");

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/shared/settings", { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const payload = await response.json();
      setSettings(payload.settings);
    };

    void load();
  }, []);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("Saving...");

    const response = await fetch("/api/shared/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    if (!response.ok) {
      setStatus("Unable to save settings.");
      return;
    }

    setStatus("Settings saved.");
  };

  return (
    <RoleAwareShell>
      <Card className="max-w-2xl space-y-6">
        <div>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Adjust personal preferences for your workspace.</CardDescription>
        </div>

        <form onSubmit={save} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slateboard-700">Board Theme</label>
            <Select
              value={settings.boardTheme}
              onValueChange={(value) =>
                setSettings((prev) => ({ ...prev, boardTheme: value as SettingsState["boardTheme"] }))
              }
              options={[
                { value: "CLASSIC", label: "Classic" },
                { value: "TOURNAMENT", label: "Tournament" },
              ]}
            />
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-slateboard-200 bg-white px-3 py-2">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={settings.notifications}
              onChange={(event) =>
                setSettings((prev) => ({ ...prev, notifications: event.target.checked }))
              }
            />
            <span className="text-sm text-slateboard-800">Enable homework reminder notifications</span>
          </label>

          <Button type="submit">Save Settings</Button>
          {status && <p className="text-sm text-slateboard-700">{status}</p>}
        </form>
      </Card>
    </RoleAwareShell>
  );
}