"use client";

import {
  Users,
  CalendarDays,
  Wallet,
  Trophy,
  LogOut,
  ClipboardCheck,
  Ambulance,
  Users2,
  FileText,
  BarChart3,
  ListChecks,
  PenTool,
  FolderOpen,
  LayoutDashboard,
  ArrowRight,
  Activity,
  Target,
  IdCard,
  ChevronRight,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";

interface DashboardUser {
  name?: string | null;
  rol?: string;
  escuela?: string;
}

const stats = [
  { label: "Total Alumnos", value: "124", delta: "+12 desde el mes pasado", icon: Users },
  { label: "Eventos del Mes", value: "28", delta: "Entrenamientos y partidos", icon: CalendarDays },
  { label: "Ingresos Mensuales", value: "$2,450,000", delta: "+8% desde el mes anterior", icon: Wallet },
  { label: "Campeonatos Activos", value: "3", delta: "En diferentes categorías", icon: Trophy },
];

const modules = [
  { title: "Gestión de Alumnos", desc: "Ver, editar y crear perfiles de alumnos", icon: Users, href: "/dashboard/alumnos", cta: "Acceder" },
  { title: "Eventos y Asistencias", desc: "Programar entrenamientos y tomar asistencia", icon: CalendarDays, href: "/dashboard/eventos", cta: "Acceder" },
  { title: "Gestión Financiera", desc: "Control de pagos e ingresos", icon: Wallet, href: "/dashboard/finanzas", cta: "Acceder" },
  { title: "Campeonatos", desc: "Gestionar competencias y planteles", icon: Trophy, href: "/dashboard/campeonatos", cta: "Acceder" },
  { title: "Consola de Alumnos", desc: "Ver información completa de cada alumno", icon: IdCard, href: "/dashboard/perfil-alumno", cta: "Ver Perfiles" },
  { title: "Emergencias", desc: "Contactos de emergencia y centros de salud", icon: Ambulance, href: "/dashboard/emergencias", cta: "Ver Emergencias" },
  { title: "Alineaciones", desc: "Crear formaciones tácticas para partidos", icon: Users2, href: "/dashboard/alineaciones", cta: "Crear Alineación" },
  { title: "Fichas de Partido", desc: "Registrar partidos, goles y tarjetas", icon: FileText, href: "/dashboard/fichas-partido", cta: "Ver Fichas" },
  { title: "Estadísticas Globales", desc: "Métricas y resumen general de la escuela", icon: BarChart3, href: "/dashboard/estadisticas", cta: "Ver Estadísticas" },
  { title: "Evaluaciones", desc: "Evaluaciones físicas y deportivas", icon: Activity, href: "/dashboard/evaluaciones", cta: "Acceder" },
  { title: "Objetivos", desc: "Seguimiento de objetivos individuales", icon: Target, href: "/dashboard/objetivos", cta: "Acceder" },
  { title: "Profesores", desc: "Gestión del equipo docente", icon: ClipboardCheck, href: "/dashboard/profesores", cta: "Acceder" },
  { title: "Planificación Anual", desc: "Programación de temporada y actividades", icon: ListChecks, href: "/dashboard/planificacion", cta: "Ver Planificación" },
  { title: "Gestión de Contenido", desc: "Personaliza la página de bienvenida", icon: PenTool, href: "/dashboard/cms", cta: "Editar Contenido" },
  { title: "Documentos y Reportes", desc: "Genera fichas, reportes y certificados", icon: FolderOpen, href: "/dashboard/documentos", cta: "Generar Reportes" },
];

export function DashboardCoordinador({ user }: { user: DashboardUser }) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-ink text-fg font-sans">
      {/* Header */}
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
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="btn-ghost-pitch h-10 px-4 rounded-xl border border-line-2 text-[13px] font-bold text-fg-2 inline-flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Page banner */}
      <div className="relative h-[140px] overflow-hidden">
        <Image src="/hero-stadium.jpg" alt="" fill className="object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="relative max-w-[1200px] mx-auto px-6 h-full flex items-center">
          <div className="flex items-center gap-4">
            <span className="icon-tile w-12 h-12 rounded-[14px] bg-pitch flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-pitch-ink" />
            </span>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-mute">Dashboard</p>
              <h2 className="font-display text-[40px] leading-none">Panel de Control</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-[20px] bg-surface border border-line p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-mute">{s.label}</span>
                  <span className="icon-tile w-10 h-10 rounded-[14px] bg-gradient-to-br from-pitch/25 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-pitch-300" />
                  </span>
                </div>
                <p className="font-display text-[44px] leading-none tabular-nums">{s.value}</p>
                <p className="mt-1 text-[13px] text-mute">{s.delta}</p>
              </div>
            );
          })}
        </div>

        {/* Module grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                onClick={() => router.push(m.href)}
                className="card-hover group cursor-pointer rounded-[20px] bg-surface border border-line p-6"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="icon-tile w-11 h-11 rounded-[14px] bg-gradient-to-br from-pitch/25 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-pitch-300" />
                  </span>
                  <h3 className="text-[16px] font-bold text-fg">{m.title}</h3>
                </div>
                <p className="text-[14px] text-fg-2 mb-4">{m.desc}</p>
                <span className="inline-flex items-center gap-2 text-[13px] font-bold text-pitch-300 group-hover:gap-3 transition-all">
                  {m.cta}<ChevronRight className="w-3 h-3" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
