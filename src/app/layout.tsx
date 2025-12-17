import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
export const metadata = { title: "HACCPDesk", description: "Dashboard HACCP" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="fr"><body><AuthProvider>{children}</AuthProvider></body></html>);
}
