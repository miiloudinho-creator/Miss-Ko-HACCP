"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { IconBarcode, IconBroom, IconBox, IconChecklist, IconPlateTemp, IconThermometer } from "@/components/Icons";
import { listDocs } from "@/lib/firestore";

export default function DashboardHome(){
  const [kpi,setKpi]=useState({equip:0,clean:0,check:0});
  useEffect(()=>{(async()=>{
    const e = await listDocs<any>("equipments");
    const c = await listDocs<any>("cleaningTasks");
    const k = await listDocs<any>("checklistItems");
    setKpi({equip:e.filter((x:any)=>x.isActive!==false).length, clean:c.filter((x:any)=>x.isActive!==false).length, check:k.filter((x:any)=>x.isActive!==false).length});
  })();},[]);

  const modules = [
    { href:"/dashboard/temperatures", title:"Températures", desc:"Relevés frigos / congélos", Icon:IconThermometer },
    { href:"/dashboard/traceability", title:"Traçabilité", desc:"Lots, DLC, fournisseurs", Icon:IconBarcode },
    { href:"/dashboard/cleaning", title:"Plan de nettoyage", desc:"Tâches + validation", Icon:IconBroom },
    { href:"/dashboard/receiving", title:"Contrôle à réception", desc:"Livraisons, conformité", Icon:IconBox },
    { href:"/dashboard/checklist", title:"Checklist", desc:"Ouverture / fermeture", Icon:IconChecklist },
    { href:"/dashboard/service-temps", title:"T°C produits", desc:"Remise en T°C / service", Icon:IconPlateTemp },
  ];

  return (
    <div className="container">
      <TopBar title="Accueil" />
      <div className="grid" style={{marginBottom:14}}>
        <div className="card" style={{padding:14}}><strong style={{fontSize:22}}>{kpi.equip}</strong><div className="small">Équipements froid</div></div>
        <div className="card" style={{padding:14}}><strong style={{fontSize:22}}>{kpi.clean}</strong><div className="small">Tâches nettoyage</div></div>
        <div className="card" style={{padding:14}}><strong style={{fontSize:22}}>{kpi.check}</strong><div className="small">Items checklist</div></div>
      </div>
      <div className="grid">
        {modules.map(m=>(
          <Link key={m.href} href={m.href} className="card module" style={{textDecoration:"none"}}>
            <div className="icon"><m.Icon/></div>
            <div><h3>{m.title}</h3><p>{m.desc}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
