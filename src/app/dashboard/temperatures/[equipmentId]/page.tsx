"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { addToCollection, listDocs, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";

export default function NewTemp(){
  const { equipmentId } = useParams<{equipmentId:string}>();
  const router = useRouter();
  const { user, profile } = useAuth();
  const [eq,setEq]=useState<any|null>(null);
  const [temp,setTemp]=useState(""); const [note,setNote]=useState(""); const [busy,setBusy]=useState(false); const [err,setErr]=useState<string|null>(null);

  useEffect(()=>{(async()=>{
    const all = await listDocs<any>("equipments");
    setEq(all.find(e=>e.id===equipmentId)||null);
  })();},[equipmentId]);

  const status = useMemo(()=>{
    if(!eq) return "unknown";
    const v = Number(temp);
    if(Number.isNaN(v)) return "unknown";
    return (v>=eq.minTemp && v<=eq.maxTemp) ? "ok" : "out_of_range";
  },[eq,temp]);

  const submit=async(e:React.FormEvent)=>{
    e.preventDefault(); setErr(null);
    if(!user || !eq) return;
    const v = Number(temp);
    if(Number.isNaN(v)) { setErr("Température invalide"); return; }
    setBusy(true);
    await addToCollection("temperatureRecords",{equipmentId:eq.id,equipmentNameSnapshot:eq.name,temperature:v,note,status,recordedAt:nowTs(),recordedByUid:user.uid,recordedByNameSnapshot:profile?.displayName||"Utilisateur"});
    setBusy(false);
    router.replace("/dashboard/history?tab=temperature");
  };

  return (
    <div className="container">
      <TopBar title="Nouveau relevé" />
      <div className="card" style={{padding:18}}>
        {!eq ? <div className="small">Équipement introuvable.</div> : (
          <>
            <div style={{fontWeight:900,fontSize:16}}>{eq.name}</div>
            <div className="small">Seuil : {eq.minTemp}°C → {eq.maxTemp}°C</div>
            <div style={{height:12}}/>
            <form onSubmit={submit} style={{display:"grid",gap:12}}>
              <div className="formRow">
                <div>
                  <label>Température (°C)</label>
                  <input className="input" value={temp} onChange={e=>setTemp(e.target.value)} placeholder="Ex: 3.4"/>
                  <div className="small">Statut : {status==="ok" ? <span className="pill ok">OK</span> : status==="out_of_range" ? <span className="pill bad">Hors seuil</span> : <span className="pill">—</span>}</div>
                </div>
                <div>
                  <label>Note</label>
                  <input className="input" value={note} onChange={e=>setNote(e.target.value)} placeholder="Ex: porte ouverte / dégivrage…"/>
                </div>
              </div>
              {err && <div className="card" style={{padding:12,borderColor:"rgba(220,38,38,.35)",background:"rgba(220,38,38,.05)"}}>{err}</div>}
              <div style={{display:"flex",gap:10}}>
                <button className="btn btnPrimary" disabled={busy}>{busy?"…":"Enregistrer"}</button>
                <button type="button" className="btn" onClick={()=>router.back()}>Retour</button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
