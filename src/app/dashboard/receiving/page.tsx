"use client";
import React, { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { addToCollection, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";

export default function Receiving(){
  const { user, profile } = useAuth();
  const [supplier,setSupplier]=useState(""); const [productName,setProductName]=useState(""); const [batchNumber,setBatchNumber]=useState("");
  const [bestBefore,setBestBefore]=useState(""); const [temperature,setTemperature]=useState(""); const [accepted,setAccepted]=useState(true);
  const [note,setNote]=useState(""); const [busy,setBusy]=useState(false); const [ok,setOk]=useState(false);

  const submit=async(e:React.FormEvent)=>{ e.preventDefault(); if(!user) return; setBusy(true); setOk(false);
    await addToCollection("receivingRecords",{supplier,productName,batchNumber,bestBefore:bestBefore||null,temperature:temperature?Number(temperature):null,accepted,note,receivedAt:nowTs(),receivedByUid:user.uid,receivedByNameSnapshot:profile?.displayName||"Utilisateur"});
    setBusy(false); setOk(true);
    setSupplier(""); setProductName(""); setBatchNumber(""); setBestBefore(""); setTemperature(""); setAccepted(true); setNote("");
  };

  return (
    <div className="container">
      <TopBar title="Contrôle à réception" />
      <div className="card" style={{padding:18}}>
        <form onSubmit={submit} style={{display:"grid",gap:12}}>
          <div className="formRow">
            <div><label>Fournisseur</label><input className="input" value={supplier} onChange={e=>setSupplier(e.target.value)} required /></div>
            <div><label>Produit</label><input className="input" value={productName} onChange={e=>setProductName(e.target.value)} required /></div>
          </div>
          <div className="formRow">
            <div><label>N° lot</label><input className="input" value={batchNumber} onChange={e=>setBatchNumber(e.target.value)} /></div>
            <div><label>DLC / DDM</label><input className="input" type="date" value={bestBefore} onChange={e=>setBestBefore(e.target.value)} /></div>
          </div>
          <div className="formRow">
            <div><label>Température (°C)</label><input className="input" value={temperature} onChange={e=>setTemperature(e.target.value)} placeholder="optionnel" /></div>
            <div><label>Conformité</label>
              <select className="input" value={accepted?"yes":"no"} onChange={e=>setAccepted(e.target.value==="yes")}>
                <option value="yes">Accepté</option><option value="no">Refusé</option>
              </select>
            </div>
          </div>
          <div><label>Note</label><textarea className="input" value={note} onChange={e=>setNote(e.target.value)} /></div>
          {ok && <div className="card" style={{padding:12,borderColor:"rgba(22,163,74,.35)",background:"rgba(22,163,74,.05)"}}>Enregistrement OK ✅</div>}
          <button className="btn btnPrimary" disabled={busy}>{busy?"…":"Enregistrer"}</button>
        </form>
      </div>
    </div>
  );
}
