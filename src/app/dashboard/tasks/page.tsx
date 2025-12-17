"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { addToCollection, listDocs, nowTs } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { isDue, Frequency } from "@/lib/frequency";

type Task = { id:string; title:string; area?:string; frequency:Frequency; isActive?:boolean; };
function tsToDate(ts:any){ return ts?.toDate ? ts.toDate() : (ts instanceof Date ? ts : null); }

export default function TasksPage(){
  const { user, profile } = useAuth();
  const [cleaning,setCleaning]=useState<Task[]>([]);
  const [checklist,setChecklist]=useState<Task[]>([]);
  const [cleanLogs,setCleanLogs]=useState<any[]>([]);
  const [checkLogs,setCheckLogs]=useState<any[]>([]);
  const [busy,setBusy]=useState<string|null>(null);

  useEffect(()=>{(async()=>{
    setCleaning((await listDocs<Task>("cleaningTasks")).filter(t=>t.isActive!==false));
    setChecklist((await listDocs<Task>("checklistItems")).filter(t=>t.isActive!==false));
    setCleanLogs(await listDocs<any>("cleaningLogs",{orderByField:"completedAt"}));
    setCheckLogs(await listDocs<any>("checklistLogs",{orderByField:"completedAt"}));
  })();},[]);

  const lastMap = useMemo(()=>{
    const m = new Map<string,Date>();
    for(const l of cleanLogs){ const d=tsToDate(l.completedAt); if(!d) continue; const k="c:"+l.taskId; if(!m.get(k) || d>m.get(k)!) m.set(k,d); }
    for(const l of checkLogs){ const d=tsToDate(l.completedAt); if(!d) continue; const k="k:"+l.itemId; if(!m.get(k) || d>m.get(k)!) m.set(k,d); }
    return m;
  },[cleanLogs,checkLogs]);

  const dueCleaning = useMemo(()=>cleaning.filter(t=>isDue(t.frequency,lastMap.get("c:"+t.id)||null)),[cleaning,lastMap]);
  const dueChecklist = useMemo(()=>checklist.filter(t=>isDue(t.frequency,lastMap.get("k:"+t.id)||null)),[checklist,lastMap]);

  const completeCleaning = async(t:Task)=>{
    if(!user) return; setBusy(t.id);
    await addToCollection("cleaningLogs",{taskId:t.id,taskTitleSnapshot:t.title,completedAt:nowTs(),completedByUid:user.uid,completedByNameSnapshot:profile?.displayName||"Utilisateur"});
    setCleanLogs(await listDocs<any>("cleaningLogs",{orderByField:"completedAt"})); setBusy(null);
  };
  const completeChecklist = async(t:Task)=>{
    if(!user) return; setBusy(t.id);
    await addToCollection("checklistLogs",{itemId:t.id,itemTitleSnapshot:t.title,completedAt:nowTs(),completedByUid:user.uid,completedByNameSnapshot:profile?.displayName||"Utilisateur"});
    setCheckLogs(await listDocs<any>("checklistLogs",{orderByField:"completedAt"})); setBusy(null);
  };

  return (
    <div className="container">
      <TopBar title="Tâches" />
      <div className="card" style={{padding:18,marginBottom:14}}>
        <div style={{fontWeight:900}}>À faire maintenant : {dueCleaning.length + dueChecklist.length}</div>
        <div className="small">Calcul selon fréquence + dernière validation.</div>
      </div>

      <div className="card" style={{padding:18,marginBottom:14}}>
        <div style={{fontWeight:800,marginBottom:10}}>Nettoyage</div>
        {dueCleaning.length===0 ? <div className="small">Rien à faire ✅</div> : (
          <table className="table"><thead><tr><th>Tâche</th><th>Fréquence</th><th></th></tr></thead>
          <tbody>{dueCleaning.map(t=>(
            <tr key={t.id}><td><strong>{t.title}</strong></td><td><span className="pill">{t.frequency}</span></td>
            <td style={{textAlign:"right"}}><button className="btn btnPrimary" disabled={busy===t.id} onClick={()=>completeCleaning(t)}>{busy===t.id?"…":"Valider"}</button></td></tr>
          ))}</tbody></table>
        )}
      </div>

      <div className="card" style={{padding:18}}>
        <div style={{fontWeight:800,marginBottom:10}}>Checklist</div>
        {dueChecklist.length===0 ? <div className="small">Rien à faire ✅</div> : (
          <table className="table"><thead><tr><th>Item</th><th>Fréquence</th><th></th></tr></thead>
          <tbody>{dueChecklist.map(t=>(
            <tr key={t.id}><td><strong>{t.title}</strong></td><td><span className="pill">{t.frequency}</span></td>
            <td style={{textAlign:"right"}}><button className="btn btnPrimary" disabled={busy===t.id} onClick={()=>completeChecklist(t)}>{busy===t.id?"…":"Valider"}</button></td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
