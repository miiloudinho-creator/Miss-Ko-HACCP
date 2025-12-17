"use client";
import React from "react";
import { useAuth } from "@/context/AuthContext";
export function TopBar({ title }: { title: string }) {
  const { profile, logout } = useAuth();
  return (
    <div className="header">
      <div>
        <div style={{fontSize:18,fontWeight:800}}>{title}</div>
        <div className="small">Connecté : <strong>{profile?.displayName}</strong> ({profile?.role})</div>
      </div>
      <div style={{display:"flex",gap:10,alignItems:"center"}}>
        <span className="badge">HACCPDesk</span>
        <button className="btn" onClick={() => logout()}>Déconnexion</button>
      </div>
    </div>
  );
}
