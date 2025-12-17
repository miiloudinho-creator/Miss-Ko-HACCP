"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { addToCollection, listDocs, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { isDue, Frequency } from "@/lib/frequency";
type Item = { id:string; title:string; category?:string; frequency:Frequency; isActive?:boolean; };
function tsToDate(ts:any){ return ts?.toDate ? ts.toDate() : (ts instanceof Date ? ts : null); }

export default function Checklist(){
  const { user, profile } = useAuth();
  const [items,setItems]=useState<Item[]>([]);
  const [logs,setLogs]=useState<any[]>([]);
  const [busy,setBusy]=useState<string|null>(null);

  useEffect(()=>{(async()=>{
    setItems((await listDocs<Item>("checklistItems")).filter(i=>i.isActive!==false));
    setLogs(await listDocs<any>("checklistLogs",{orderByField:"completedAt"}));
  })();},[]);

  const lastMap = useMemo(()=>{
    const m=new Map<string,Date>();
    for(const l of logs){ const d=tsToDate(l.completedAt); if(!d) continue; if(!m.get(l.itemId)||d>m.get(l.itemId)!) m.set(l.itemId,d); }
    return m;
  },[logs]);

  const due = useMemo(()=>items.filter(i=>isDue(i.frequency,lastMap.get(i.id)||null)),[items,lastMap]);

  const complete=async(i:Item)=>{
    if(!user) return; setBusy(i.id);
    await addToCollection("checklistLogs",{itemId:i.id,itemTitleSnapshot:i.title,completedAt:nowTs(),completedByUid:user.uid,completedByNameSnapshot:profile?.displayName||"Utilisateur"});
    setLogs(await listDocs<any>("checklistLogs",{orderByField:"completedAt"})); setBusy(null);
  };

  return (
    <div className="container">
      <TopBar title="Checklist" />
      <div className="card" style={{padding:18}}>
        <div style={{fontWeight:800,marginBottom:10}}>Items dus</div>
        {due.length===0 ? <div className="small">Checklist à jour ✅</div> : (
          <table className="table"><thead><tr><th>Item</th><th>Fréquence</th><th></th></tr></thead>
          <tbody>{due.map(i=>(
            <tr key={i.id}><td><strong>{i.title}</strong><div className="small">{i.category||""}</div></td><td><span className="pill">{i.frequency}</span></td>
            <td style={{textAlign:"right"}}><button className="btn btnPrimary" disabled={busy===i.id} onClick={()=>complete(i)}>{busy===i.id?"…":"Valider"}</button></td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
