"use client";
import React, { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { addToCollection, listDocs, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";

export default function Traceability(){
  const { user, profile } = useAuth();
  const [batches,setBatches]=useState<any[]>([]);
  const [productName,setProductName]=useState(""); const [supplier,setSupplier]=useState(""); const [batchNumber,setBatchNumber]=useState(""); const [bestBefore,setBestBefore]=useState("");
  const [busy,setBusy]=useState(false);

  const refresh=async()=>setBatches(await listDocs<any>("batches",{orderByField:"createdAt"}));
  useEffect(()=>{refresh();},[]);

  const submit=async(e:React.FormEvent)=>{ e.preventDefault(); if(!user) return; setBusy(true);
    await addToCollection("batches",{productName,supplier,batchNumber,bestBefore:bestBefore||null,createdAt:nowTs(),createdByUid:user.uid,createdByNameSnapshot:profile?.displayName||"Utilisateur"});
    setProductName(""); setSupplier(""); setBatchNumber(""); setBestBefore("");
    await refresh(); setBusy(false);
  };

  return (
    <div className="container">
      <TopBar title="Traçabilité" />
      <div className="card" style={{padding:18,marginBottom:14}}>
        <div style={{fontWeight:800,marginBottom:10}}>Créer un lot</div>
        <form onSubmit={submit} style={{display:"grid",gap:12}}>
          <div className="formRow">
            <div><label>Produit</label><input className="input" value={productName} onChange={e=>setProductName(e.target.value)} required /></div>
            <div><label>Fournisseur</label><input className="input" value={supplier} onChange={e=>setSupplier(e.target.value)} required /></div>
          </div>
          <div className="formRow">
            <div><label>N° lot</label><input className="input" value={batchNumber} onChange={e=>setBatchNumber(e.target.value)} required /></div>
            <div><label>DLC / DDM</label><input className="input" type="date" value={bestBefore} onChange={e=>setBestBefore(e.target.value)} /></div>
          </div>
          <button className="btn btnPrimary" disabled={busy}>{busy?"…":"Créer le lot"}</button>
        </form>
      </div>

      <div className="card" style={{padding:18}}>
        <div style={{fontWeight:800,marginBottom:10}}>Lots récents</div>
        {batches.length===0 ? <div className="small">Aucun lot.</div> : (
          <table className="table"><thead><tr><th>Produit</th><th>Fournisseur</th><th>Lot</th><th>DLC/DDM</th></tr></thead>
          <tbody>{batches.map(b=>(
            <tr key={b.id}><td><strong>{b.productName}</strong></td><td className="small">{b.supplier}</td><td><span className="pill">{b.batchNumber}</span></td><td className="small">{b.bestBefore||"—"}</td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
