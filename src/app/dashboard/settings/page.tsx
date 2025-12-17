"use client";
import React, { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { useAuth } from "@/context/AuthContext";
import { addToCollection, deleteFromCollection, listDocs, updateInCollection } from "@/lib/firestore";
import { Frequency } from "@/lib/frequency";

export default function Settings(){
  const { profile } = useAuth();
  const isAdmin = profile?.role==="admin";

  const [equip,setEquip]=useState<any[]>([]);
  const [clean,setClean]=useState<any[]>([]);
  const [check,setCheck]=useState<any[]>([]);

  const [eqName,setEqName]=useState(""); const [eqLocation,setEqLocation]=useState(""); const [eqMin,setEqMin]=useState("0"); const [eqMax,setEqMax]=useState("4");
  const [taskTitle,setTaskTitle]=useState(""); const [taskArea,setTaskArea]=useState(""); const [taskFreq,setTaskFreq]=useState<Frequency>("daily");
  const [itemTitle,setItemTitle]=useState(""); const [itemCategory,setItemCategory]=useState(""); const [itemFreq,setItemFreq]=useState<Frequency>("daily");

  const refresh=async()=>{
    setEquip(await listDocs<any>("equipments"));
    setClean(await listDocs<any>("cleaningTasks"));
    setCheck(await listDocs<any>("checklistItems"));
  };
  useEffect(()=>{refresh();},[]);

  if(!isAdmin){
    return (<div className="container"><TopBar title="Paramètres"/><div className="card" style={{padding:18}}>
      <div style={{fontWeight:900}}>Accès restreint</div><div className="small">Seul l’admin configure l’application.</div>
    </div></div>);
  }

  const addEquipment=async(e:React.FormEvent)=>{ e.preventDefault();
    await addToCollection("equipments",{name:eqName,location:eqLocation,minTemp:Number(eqMin),maxTemp:Number(eqMax),type:"fridge",isActive:true});
    setEqName(""); setEqLocation(""); await refresh();
  };
  const addTask=async(e:React.FormEvent)=>{ e.preventDefault();
    await addToCollection("cleaningTasks",{title:taskTitle,area:taskArea,frequency:taskFreq,isActive:true});
    setTaskTitle(""); setTaskArea(""); setTaskFreq("daily"); await refresh();
  };
  const addItem=async(e:React.FormEvent)=>{ e.preventDefault();
    await addToCollection("checklistItems",{title:itemTitle,category:itemCategory,frequency:itemFreq,isActive:true});
    setItemTitle(""); setItemCategory(""); setItemFreq("daily"); await refresh();
  };
  const toggle=async(col:string,id:string,isActive:boolean)=>{ await updateInCollection(col,id,{isActive:!isActive}); await refresh(); };
  const remove=async(col:string,id:string)=>{ await deleteFromCollection(col,id); await refresh(); };

  return (
    <div className="container">
      <TopBar title="Paramètres (Admin)" />

      <div className="card" style={{padding:18,marginBottom:14}}>
        <div style={{fontWeight:900,marginBottom:6}}>Équipements froid</div>
        <form onSubmit={addEquipment} style={{display:"grid",gap:12}}>
          <div className="formRow">
            <div><label>Nom</label><input className="input" value={eqName} onChange={e=>setEqName(e.target.value)} required/></div>
            <div><label>Emplacement</label><input className="input" value={eqLocation} onChange={e=>setEqLocation(e.target.value)} /></div>
          </div>
          <div className="formRow">
            <div><label>Min</label><input className="input" value={eqMin} onChange={e=>setEqMin(e.target.value)} /></div>
            <div><label>Max</label><input className="input" value={eqMax} onChange={e=>setEqMax(e.target.value)} /></div>
          </div>
          <button className="btn btnPrimary">Ajouter</button>
        </form>
        <div style={{height:12}}/>
        {equip.length===0 ? <div className="small">Aucun.</div> : (
          <table className="table"><thead><tr><th>Nom</th><th>Seuil</th><th>Actif</th><th></th></tr></thead>
          <tbody>{equip.map(e=>(
            <tr key={e.id}><td><strong>{e.name}</strong><div className="small">{e.location||""}</div></td><td className="small">{e.minTemp}→{e.maxTemp}°C</td>
              <td>{e.isActive===false ? <span className="pill bad">off</span> : <span className="pill ok">on</span>}</td>
              <td style={{textAlign:"right",display:"flex",justifyContent:"flex-end",gap:8}}>
                <button className="btn" onClick={()=>toggle("equipments",e.id,e.isActive!==false)}>{e.isActive===false?"Activer":"Désactiver"}</button>
                <button className="btn btnDanger" onClick={()=>remove("equipments",e.id)}>Supprimer</button>
              </td>
            </tr>
          ))}</tbody></table>
        )}
      </div>

      <div className="card" style={{padding:18,marginBottom:14}}>
        <div style={{fontWeight:900,marginBottom:6}}>Plan de nettoyage</div>
        <form onSubmit={addTask} style={{display:"grid",gap:12}}>
          <div className="formRow">
            <div><label>Tâche</label><input className="input" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} required/></div>
            <div><label>Zone</label><input className="input" value={taskArea} onChange={e=>setTaskArea(e.target.value)} /></div>
          </div>
          <div><label>Fréquence</label>
            <select className="input" value={taskFreq} onChange={e=>setTaskFreq(e.target.value as Frequency)}>
              <option value="daily">Quotidien</option><option value="weekly">Hebdo</option><option value="monthly">Mensuel</option>
            </select>
          </div>
          <button className="btn btnPrimary">Ajouter</button>
        </form>
        <div style={{height:12}}/>
        {clean.length===0 ? <div className="small">Aucun.</div> : (
          <table className="table"><thead><tr><th>Tâche</th><th>Fréquence</th><th>Actif</th><th></th></tr></thead>
          <tbody>{clean.map(t=>(
            <tr key={t.id}><td><strong>{t.title}</strong><div className="small">{t.area||""}</div></td><td><span className="pill">{t.frequency}</span></td>
              <td>{t.isActive===false ? <span className="pill bad">off</span> : <span className="pill ok">on</span>}</td>
              <td style={{textAlign:"right",display:"flex",justifyContent:"flex-end",gap:8}}>
                <button className="btn" onClick={()=>toggle("cleaningTasks",t.id,t.isActive!==false)}>{t.isActive===false?"Activer":"Désactiver"}</button>
                <button className="btn btnDanger" onClick={()=>remove("cleaningTasks",t.id)}>Supprimer</button>
              </td>
            </tr>
          ))}</tbody></table>
        )}
      </div>

      <div className="card" style={{padding:18}}>
        <div style={{fontWeight:900,marginBottom:6}}>Checklist</div>
        <form onSubmit={addItem} style={{display:"grid",gap:12}}>
          <div className="formRow">
            <div><label>Item</label><input className="input" value={itemTitle} onChange={e=>setItemTitle(e.target.value)} required/></div>
            <div><label>Catégorie</label><input className="input" value={itemCategory} onChange={e=>setItemCategory(e.target.value)} /></div>
          </div>
          <div><label>Fréquence</label>
            <select className="input" value={itemFreq} onChange={e=>setItemFreq(e.target.value as Frequency)}>
              <option value="daily">Quotidien</option><option value="weekly">Hebdo</option><option value="monthly">Mensuel</option>
            </select>
          </div>
          <button className="btn btnPrimary">Ajouter</button>
        </form>
        <div style={{height:12}}/>
        {check.length===0 ? <div className="small">Aucun.</div> : (
          <table className="table"><thead><tr><th>Item</th><th>Fréquence</th><th>Actif</th><th></th></tr></thead>
          <tbody>{check.map(i=>(
            <tr key={i.id}><td><strong>{i.title}</strong><div className="small">{i.category||""}</div></td><td><span className="pill">{i.frequency}</span></td>
              <td>{i.isActive===false ? <span className="pill bad">off</span> : <span className="pill ok">on</span>}</td>
              <td style={{textAlign:"right",display:"flex",justifyContent:"flex-end",gap:8}}>
                <button className="btn" onClick={()=>toggle("checklistItems",i.id,i.isActive!==false)}>{i.isActive===false?"Activer":"Désactiver"}</button>
                <button className="btn btnDanger" onClick={()=>remove("checklistItems",i.id)}>Supprimer</button>
              </td>
            </tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
