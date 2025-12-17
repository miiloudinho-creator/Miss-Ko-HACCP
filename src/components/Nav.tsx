"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
function Item({ href, label }: { href: string; label: string }) {
  const p = usePathname();
  const active = p === href || p.startsWith(href + "/");
  return <Link href={href} className={active ? "active" : ""}><span style={{fontSize:10}}>●</span><span>{label}</span></Link>;
}
export function Nav(){
  return (
    <div className="nav">
      <div className="navInner">
        <Item href="/dashboard" label="Accueil" />
        <Item href="/dashboard/tasks" label="Tâches" />
        <Item href="/dashboard/history" label="Historique" />
        <Item href="/dashboard/settings" label="Paramètres" />
      </div>
    </div>
  );
}
