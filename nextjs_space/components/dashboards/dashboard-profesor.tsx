"use client";

import {
  Users, CalendarDays, Target, Activity, LogOut, ClipboardCheck, Ambulance, Users2, FileText,
  Trophy, BarChart3, ListChecks, FolderOpen, LayoutDashboard, ChevronRight,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface DashboardUser { name?: string | null; rol?: string; escuela?: string; }

const modules = [
  { title: "Gestión de Alumnos", desc: "Ver datos y progreso de alumnos", icon: Users, href: "/dashboard/alumnos" },
  { title: "Eventos y Asistencias", desc: "Entrenamientos y control de asistencia", icon: CalendarDays, href: "/dashboard/eventos" },
  { title: "Evaluaciones", desc: "Evaluaciones físicas y deportivas", icon: Activity, href: "/dashboard/evaluaciones" },
  { title: "Objetivos", desc: "Seguimiento de objetivos individuales", icon: Target, href: "/dashboard/objetivos" },
  { title: "Asistencias", desc: "Registro y control de asistencia", icon: ClipboardCheck, href: "/dashboard/asistencias" },
  { title: "Alineaciones", desc: "Formaciones tácticas para partidos", icon: Users2, href: "/dashboard/alineaciones" },
  { title: "Fichas de Partido", desc: "Registrar partidos, goles y tarjetas", icon: FileText, href: "/dashboard/fichas-partido" },
  { title: "Campeonatos", desc: "Gestionar competencias y planteles", icon: Trophy, href: "/dashboard/campeonatos" },
  { title: "Estadísticas", desc: "Métricas y resumen general", icon: BarChart3, href: "/dashboard/estadisticas" },
  { title: "Planificación", desc: "Programación de temporada", icon: ListChecks, href: "/dashboard/planificacion" },
  { title: "Emergencias", desc: "Contactos de emergencia", icon: Ambulance, href: "/dashboard/emergencias" },
  { title: "Documentos", desc: "Fichas y reportes", icon: FolderOpen, href: "/dashboard/documentos" },
];

export function DashboardProfesor({ user }: { user: DashboardUser }) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-ink text-fg font-sans">
      <header className="bg-elev border-b border-line">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-pitch flex items-center justify-center">
              <Trophy className="w-4 h-4 text-pitch-ink" />
            </span>
            <div>
              <h1 className="text-[16px] font-bold text-fg leading-tight">{user.escuela}</h1>
              <p className="text-[12px] text-mute">{user.rol} — {user.name || 'Usuario'}</p>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="btn-ghost-pitch h-10 px-4 rounded-xl border border-line-2 text-[13px] font-bold text-fg-2 inline-flex items-center gap-2">
            <LogOut className="w-4 h-4" />Cerrar Sesión
          </button>
        </div>
      </header>
      <div className="relative h-[140px] overflow-hidden">
        <Image src="/training-kids.jpg" alt="" fill className="object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="relative max-w-[1200px] mx-auto px-6 h-full flex items-center">
          <div className="flex items-center gap-4">
            <span className="icon-tile w-12 h-12 rounded-[14px] bg-pitch flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-pitch-ink" />
            </span>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-mute">Dashboard</p>
              <h2 className="font-display text-[40px] leading-none">Panel de Profesor</h2>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.title} onClick={() => router.push(m.href)} className="card-hover group cursor-pointer rounded-[20px] bg-surface border border-line p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="icon-tile w-11 h-11 rounded-[14px] bg-gradient-to-br from-pitch/25 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-pitch-300" />
                  </span>
                  <h3 className="text-[16px] font-bold text-fg">{m.title}</h3>
                </div>
                <p className="text-[14px] text-fg-2 mb-4">{m.desc}</p>
                <span className="inline-flex items-center gap-2 text-[13px] font-bold text-pitch-300 group-hover:gap-3 transition-all">
                  Acceder<ChevronRight className="w-3 h-3" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
