"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Menu, User2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export interface NavigationItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AppShellProps {
  title: string;
  roleLabel: string;
  navItems: NavigationItem[];
  children: React.ReactNode;
}

export default function AppShell({ title, roleLabel, navItems, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const activeTitle = useMemo(() => {
    const active = navItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
    return active?.label ?? title;
  }, [navItems, pathname, title]);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory-100 via-ivory-50 to-wood-50 bg-grid-ivory bg-grid-ivory pb-20 md:pb-0">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <aside className="hidden w-72 flex-col border-r border-wood-200/60 bg-slateboard-900 text-ivory-100 md:flex">
          <div className="border-b border-slateboard-700/70 px-6 py-6">
            <p className="font-heading text-3xl tracking-tight">ChessCoach</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-wood-200">{roleLabel}</p>
          </div>
          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                    active ? "bg-wood-500 text-ivory-50" : "text-ivory-100/85 hover:bg-slateboard-800"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-wood-200/60 bg-white/85 backdrop-blur">
            <div className="flex h-16 items-center justify-between px-4 md:px-8">
              <div>
                <p className="font-heading text-2xl text-slateboard-900">{activeTitle}</p>
              </div>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="inline-flex items-center gap-2 rounded-xl border border-wood-200 bg-ivory-50 px-3 py-2 text-sm text-slateboard-900">
                    <Menu className="h-4 w-4" />
                    <span className="hidden sm:inline">{user?.name ?? "Account"}</span>
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    className="z-50 w-56 rounded-xl border border-wood-200 bg-white p-1 shadow-board"
                  >
                    <DropdownMenu.Item asChild>
                      <Link href="/profile" className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slateboard-800 hover:bg-slateboard-50">
                        <User2 className="h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link href="/settings" className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slateboard-800 hover:bg-slateboard-50">
                        <User2 className="h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-slateboard-100" />
                    <DropdownMenu.Item
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                      onSelect={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-wood-200 bg-white/95 p-2 shadow-[0_-10px_40px_-25px_rgba(15,23,42,.65)] md:hidden">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px]",
                  active ? "text-wood-700" : "text-slateboard-500"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}