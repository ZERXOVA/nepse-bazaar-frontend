"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/stores/auth";

export default function Home() {
  const router = useRouter();
  const { ready, refresh } = useAuth();
  useEffect(() => {
    if (ready) router.replace(refresh ? "/dashboard" : "/login");
  }, [ready, refresh, router]);
  return null;
}
