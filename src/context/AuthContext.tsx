"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ensureUserProfile, UserProfile } from "@/lib/firestore";

type AuthState = { user: User | null; profile: UserProfile | null; loading: boolean; logout: () => Promise<void>; };
const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u);
    setLoading(true);
    try { setProfile(u ? await ensureUserProfile(u) : null); }
    finally { setLoading(false); }
  }), []);

  const logout = async () => { await signOut(auth); };
  const value = useMemo(() => ({ user, profile, loading, logout }), [user, profile, loading]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAuth(){ const v = useContext(Ctx); if(!v) throw new Error("useAuth inside AuthProvider"); return v; }
