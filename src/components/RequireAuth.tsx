"use client";
import React, { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if(!loading && !user) router.replace("/login"); }, [loading, user, router]);
  if (loading) return <div className="container"><div className="card" style={{padding:18}}>Chargement…</div></div>;
  if (!user) return null;
  return <>{children}</>;
}
