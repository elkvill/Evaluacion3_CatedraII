"use client";

import { SidebarTrigger } from "@/components/ui/sidebar"
import { usePathname } from "next/navigation";

export function AppHeader() {
  const pathname = usePathname();

  const getTitle = () => {
    if (pathname.startsWith("/dashboard")) return "Dashboard Gerencial";
    if (pathname.startsWith("/personnel")) return "Gestión de Personal";
    if (pathname.startsWith("/evaluations")) return "Evaluaciones de Desempeño";
    if (pathname.startsWith("/inventory")) return "Inventario Rápido";
    if (pathname.startsWith("/announcements")) return "Anuncios Internos";
    return "ManagerPro HQ";
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="flex-1">
        <h1 className="text-xl font-semibold tracking-tight">{getTitle()}</h1>
      </div>
    </header>
  )
}
