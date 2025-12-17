"use client";
import React, { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { addToCollection, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";

export default function ServiceTemps(){
  const { user, profile } = useAuth();
  const [itemName,setItemName]=useState(""); const [temperature,setTemperature]=useState(""); const [note,setNote]=useState("");
  const [busy,setBusy]=useState(false); const [ok,setOk]=useState(false);

  const submit=async(e:React.FormEvent)=>{ e.preventDefault(); if(!user) return; setBusy(true); setOk(false);
    await addToCollection("serviceTemps",{itemName,temperature:Number(temperature),note,measuredAt:nowTs(),measuredByUid:user.uid,measuredByNameSnapshot:profile?.displayName||"Utilisateur"});
    setBusy(false); setOk(true); setItemName(""); setTemperature(""); setNote("");
  };

  return (
    <div className="container">
      <TopBar title="T°C produits" />
      <div className="card" style={{padding:18}}>
        <form onSubmit={submit} style={{display:"grid",gap:12}}>
          <div className="formRow">
            <div><label>Produit / Plat</label><input className="input" value={itemName} onChange={e=>setItemName(e.target.value)} required /></div>
            <div><label>Température (°C)</label><input className="input" value={temperature} onChange={e=>setTemperature(e.target.value)} required /></div>
          </div>
          <div><label>Note</label><textarea className="input" value={note} onChange={e=>setNote(e.target.value)} /></div>
          {ok && <div className="card" style={{padding:12,borderColor:"rgba(22,163,74,.35)",background:"rgba(22,163,74,.05)"}}>Enregistrement OK ✅</div>}
          <button className="btn btnPrimary" disabled={busy}>{busy?"…":"Enregistrer"}</button>
        </form>
      </div>
    </div>
  );
}
