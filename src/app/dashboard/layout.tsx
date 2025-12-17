import { RequireAuth } from "@/components/RequireAuth";
import { Nav } from "@/components/Nav";
export default function DashboardLayout({ children }: { children: React.ReactNode }){
  return (<RequireAuth>{children}<Nav/></RequireAuth>);
}
