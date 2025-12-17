import Link from "next/link";
export default function Home(){
  return (
    <div className="container">
      <div className="card" style={{padding:18}}>
        <h1 style={{marginTop:0}}>HACCPDesk</h1>
        <p style={{color:"var(--muted)"}}>Températures • Nettoyage • Réception • Traçabilité • Checklists • Historique</p>
        <Link className="btn btnPrimary" href="/login">Se connecter</Link>
      </div>
    </div>
  );
}
