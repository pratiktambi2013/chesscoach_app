"use client";

import { BookOpenCheck, ClipboardList, GraduationCap, LayoutDashboard, Settings, UserCircle } from "lucide-react";
import type { NavigationItem } from "@/components/shared/AppShell";

export const coachNavItems: NavigationItem[] = [
  { label: "Dashboard", href: "/coach/dashboard", icon: LayoutDashboard },
  { label: "Batches", href: "/coach/batches", icon: ClipboardList },
  { label: "Homework", href: "/coach/homework/create", icon: BookOpenCheck },
  { label: "Profile", href: "/profile", icon: UserCircle },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const studentNavItems: NavigationItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "My Batches", href: "/student/my-batches", icon: GraduationCap },
  { label: "Homework", href: "/student/homework", icon: BookOpenCheck },
  { label: "Profile", href: "/profile", icon: UserCircle },
  { label: "Settings", href: "/settings", icon: Settings },
];