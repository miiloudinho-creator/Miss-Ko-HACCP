"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { listDocs } from "@/lib/firestore";
export default function TemperaturesPage(){
  const [eq,setEq]=useState<any[]>([]);
  useEffect(()=>{(async()=>setEq((await listDocs<any>("equipments")).filter(e=>e.isActive!==false)))();},[]);
  return (
    <div className="container">
      <TopBar title="Températures" />
      <div className="card" style={{padding:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div><div style={{fontWeight:800}}>Équipements</div><div className="small">Clique pour saisir un relevé.</div></div>
          <Link className="btn" href="/dashboard/settings">Configurer</Link>
        </div>
        <div style={{height:12}}/>
        {eq.length===0 ? <div className="small">Aucun équipement. Ajoute-les dans Paramètres.</div> : (
          <table className="table"><thead><tr><th>Équipement</th><th>Seuil</th><th></th></tr></thead>
          <tbody>{eq.map(e=>(
            <tr key={e.id}><td><strong>{e.name}</strong><div className="small">{e.location||""}</div></td>
            <td><span className="pill">{e.minTemp}°C → {e.maxTemp}°C</span></td>
            <td style={{textAlign:"right"}}><Link className="btn btnPrimary" href={`/dashboard/temperatures/${e.id}`}>Nouveau relevé</Link></td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
