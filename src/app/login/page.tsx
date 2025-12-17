"use client";
import React, { useEffect, useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage(){
  const { user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login"|"signup">("login");
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [displayName,setDisplayName]=useState("");
  const [err,setErr]=useState<string|null>(null); const [busy,setBusy]=useState(false);

  useEffect(()=>{ if(user) router.replace("/dashboard"); }, [user,router]);

  const onSubmit=async(e:React.FormEvent)=>{ e.preventDefault(); setErr(null); setBusy(true);
    try{
      if(mode==="login"){ await signInWithEmailAndPassword(auth,email,password); }
      else{
        const cred = await createUserWithEmailAndPassword(auth,email,password);
        if(displayName.trim()) await updateProfile(cred.user,{displayName:displayName.trim()});
      }
      router.replace("/dashboard");
    }catch(e:any){ setErr(e?.message||"Erreur"); } finally{ setBusy(false); }
  };

  return (
    <div className="container" style={{maxWidth:520}}>
      <div className="card" style={{padding:18}}>
        <div className="header">
          <div><div style={{fontSize:22,fontWeight:900}}>HACCPDesk</div><div className="small">Connexion sécurisée (Firebase)</div></div>
          <span className="badge">{mode==="login"?"Connexion":"Création"}</span>
        </div>
        <form onSubmit={onSubmit} style={{display:"grid",gap:12}}>
          {mode==="signup" && (<div><label>Nom</label><input className="input" value={displayName} onChange={e=>setDisplayName(e.target.value)} /></div>)}
          <div><label>Email</label><input className="input" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <div><label>Mot de passe</label><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
          {err && (<div className="card" style={{padding:12,borderColor:"rgba(220,38,38,.35)",background:"rgba(220,38,38,.05)"}}>{err}</div>)}
          <button className="btn btnPrimary" disabled={busy}>{busy?"…":(mode==="login"?"Se connecter":"Créer le compte")}</button>
          <button type="button" className="btn" onClick={()=>setMode(mode==="login"?"signup":"login")}>{mode==="login"?"Créer un compte":"J’ai déjà un compte"}</button>
          <div className="small">Admin auto si email = <code>NEXT_PUBLIC_BOOTSTRAP_ADMIN_EMAIL</code> (1er login).</div>
        </form>
      </div>
    </div>
  );
}
