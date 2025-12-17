"use client";
import React, { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { listDocs } from "@/lib/firestore";
import { useSearchParams } from "next/navigation";

function fmt(ts:any){
  const d = ts?.toDate ? ts.toDate() : (ts instanceof Date ? ts : null);
  return d ? d.toLocaleString("fr-FR") : "—";
}

export default function History(){
  const sp = useSearchParams();
  const [tab,setTab]=useState(sp.get("tab")||"temperature");
  const [rows,setRows]=useState<any[]>([]);

  useEffect(()=>{(async()=>{
    const map:any = { temperature:"temperatureRecords", cleaning:"cleaningLogs", checklist:"checklistLogs", receiving:"receivingRecords", service:"serviceTemps" };
    const col = map[tab] || "temperatureRecords";
    const fieldMap:any = { temperature:"recordedAt", cleaning:"completedAt", checklist:"completedAt", receiving:"receivedAt", service:"measuredAt" };
    setRows(await listDocs<any>(col,{orderByField:fieldMap[tab] || "recordedAt"}));
  })();},[tab]);

  return (
    <div className="container">
      <TopBar title="Historique" />
      <div className="card" style={{padding:18,marginBottom:14}}>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <button className={"btn "+(tab==="temperature"?"btnPrimary":"")} onClick={()=>setTab("temperature")}>Températures</button>
          <button className={"btn "+(tab==="cleaning"?"btnPrimary":"")} onClick={()=>setTab("cleaning")}>Nettoyage</button>
          <button className={"btn "+(tab==="checklist"?"btnPrimary":"")} onClick={()=>setTab("checklist")}>Checklist</button>
          <button className={"btn "+(tab==="receiving"?"btnPrimary":"")} onClick={()=>setTab("receiving")}>Réception</button>
          <button className={"btn "+(tab==="service"?"btnPrimary":"")} onClick={()=>setTab("service")}>T°C produits</button>
        </div>
        <div className="small" style={{marginTop:10}}>Export CSV/PDF = extension simple.</div>
      </div>

      <div className="card" style={{padding:18}}>
        {rows.length===0 ? <div className="small">Aucune donnée.</div> : (
          <table className="table">
            <thead><tr><th>Date</th><th>Données</th></tr></thead>
            <tbody>{rows.map(r=>(
              <tr key={r.id}>
                <td className="small">{fmt(r.recordedAt||r.completedAt||r.receivedAt||r.measuredAt||r.createdAt)}</td>
                <td className="small"><pre style={{margin:0,whiteSpace:"pre-wrap"}}>{JSON.stringify(r,null,2)}</pre></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
