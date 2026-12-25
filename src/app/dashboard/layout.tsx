"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Shell } from "@/components/layout/shell";
import { Skeleton } from "@/components/shared/states";
import { useAuth } from "@/stores/auth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { ready, refresh } = useAuth();
  useEffect(() => {
    if (ready && !refresh) router.replace("/login");
  }, [ready, refresh, router]);
  if (!ready || !refresh) return <div className="p-6"><Skeleton rows={5} /></div>;
  return <Shell>{children}</Shell>;
}
