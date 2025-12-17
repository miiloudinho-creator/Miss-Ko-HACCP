"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { addToCollection, listDocs, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { isDue, Frequency } from "@/lib/frequency";
type Task = { id:string; title:string; area?:string; frequency:Frequency; isActive?:boolean; };
function tsToDate(ts:any){ return ts?.toDate ? ts.toDate() : (ts instanceof Date ? ts : null); }

export default function Cleaning(){
  const { user, profile } = useAuth();
  const [tasks,setTasks]=useState<Task[]>([]);
  const [logs,setLogs]=useState<any[]>([]);
  const [busy,setBusy]=useState<string|null>(null);

  useEffect(()=>{(async()=>{
    setTasks((await listDocs<Task>("cleaningTasks")).filter(t=>t.isActive!==false));
    setLogs(await listDocs<any>("cleaningLogs",{orderByField:"completedAt"}));
  })();},[]);

  const lastMap = useMemo(()=>{
    const m=new Map<string,Date>();
    for(const l of logs){ const d=tsToDate(l.completedAt); if(!d) continue; if(!m.get(l.taskId)||d>m.get(l.taskId)!) m.set(l.taskId,d); }
    return m;
  },[logs]);

  const due = useMemo(()=>tasks.filter(t=>isDue(t.frequency,lastMap.get(t.id)||null)),[tasks,lastMap]);

  const complete=async(t:Task)=>{
    if(!user) return; setBusy(t.id);
    await addToCollection("cleaningLogs",{taskId:t.id,taskTitleSnapshot:t.title,completedAt:nowTs(),completedByUid:user.uid,completedByNameSnapshot:profile?.displayName||"Utilisateur"});
    setLogs(await listDocs<any>("cleaningLogs",{orderByField:"completedAt"})); setBusy(null);
  };

  return (
    <div className="container">
      <TopBar title="Plan de nettoyage" />
      <div className="card" style={{padding:18}}>
        <div style={{fontWeight:800,marginBottom:10}}>Tâches dues</div>
        {due.length===0 ? <div className="small">Aucune tâche à faire ✅</div> : (
          <table className="table"><thead><tr><th>Tâche</th><th>Zone</th><th>Fréquence</th><th></th></tr></thead>
          <tbody>{due.map(t=>(
            <tr key={t.id}><td><strong>{t.title}</strong></td><td className="small">{t.area||""}</td><td><span className="pill">{t.frequency}</span></td>
            <td style={{textAlign:"right"}}><button className="btn btnPrimary" disabled={busy===t.id} onClick={()=>complete(t)}>{busy===t.id?"…":"Valider"}</button></td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
