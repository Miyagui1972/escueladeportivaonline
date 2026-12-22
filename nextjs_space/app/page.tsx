import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Trophy, Users, CalendarDays, Activity, Target, Wallet, ArrowRight, School, LogIn } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const iconMap: Record<string, React.ElementType> = {
  Users, Trophy, Calendar: CalendarDays, Target, BookOpen: Wallet, Activity, FileText: Target, Settings: Trophy,
};

interface ContenidoCMS {
  id: string;
  tipo: string;
  clave: string;
  titulo: string | null;
  contenido: string | null;
  icono: string | null;
  orden: number;
  activo: boolean;
}

async function getContenidoCMS() {
  try {
    return await prisma.contenidoWeb.findMany({
      where: { activo: true },
      orderBy: [{ tipo: 'asc' }, { orden: 'asc' }],
    });
  } catch {
    return [];
  }
}

const defaultFeatures = [
  { titulo: 'Gestión de Alumnos', contenido: 'Control completo de datos personales, evaluaciones y seguimiento del progreso de cada alumno.', icono: 'Users', num: '01' },
  { titulo: 'Eventos y Asistencias', contenido: 'Organiza entrenamientos, amistosos y campeonatos con control detallado de asistencias.', icono: 'Calendar', num: '02' },
  { titulo: 'Evaluaciones', contenido: 'Evaluaciones físicas y deportivas para el desarrollo integral de los jugadores.', icono: 'Activity', num: '03' },
  { titulo: 'Objetivos Individuales', contenido: 'Seguimiento personalizado de objetivos técnicos, tácticos y psicológicos.', icono: 'Target', num: '04' },
  { titulo: 'Gestión Financiera', contenido: 'Control de pagos, matrículas y finanzas de la escuela de manera transparente.', icono: 'BookOpen', num: '05' },
  { titulo: 'Campeonatos', contenido: 'Gestión completa de campeonatos, planteles y estadísticas de competencia.', icono: 'Trophy', num: '06' },
];

const featureIcons: Record<string, React.ElementType> = {
  Users, Calendar: CalendarDays, Activity, Target, BookOpen: Wallet, Trophy,
};

const tickerItems = ['Gestión de Alumnos', 'Eventos y Asistencias', 'Evaluaciones', 'Objetivos Individuales', 'Gestión Financiera', 'Campeonatos'];

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/dashboard');

  const contenidos = await getContenidoCMS();
  const heroTitulo = contenidos.find((c: ContenidoCMS) => c.tipo === 'HERO_TITULO');
  const heroDesc = contenidos.find((c: ContenidoCMS) => c.tipo === 'HERO_DESCRIPCION');
  const seccionTitulo = contenidos.find((c: ContenidoCMS) => c.tipo === 'SECCION_TITULO');
  const features = contenidos.filter((c: ContenidoCMS) => c.tipo === 'FEATURE_CARD').sort((a: ContenidoCMS, b: ContenidoCMS) => a.orden - b.orden);
  const contacto = contenidos.find((c: ContenidoCMS) => c.tipo === 'CONTACTO');
  const displayFeatures = features.length > 0
    ? features.map((f: any, i: number) => ({ ...f, num: String(i + 1).padStart(2, '0') }))
    : defaultFeatures;

  return (
    <div className="min-h-screen bg-ink text-fg font-sans">
      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-30">
        <nav className="max-w-[1200px] mx-auto px-6 h-[84px] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="relative pulse-ring w-11 h-11 rounded-full bg-pitch flex items-center justify-center shadow-[0_0_24px_rgba(34,197,94,.55)]">
              <Trophy className="w-5 h-5 text-pitch-ink group-hover:rotate-12 transition-transform" />
            </span>
            <span className="font-display text-[28px] leading-none tracking-[0.02em]">
              Escuelas Deportivas <span className="text-pitch-300">Online</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/registro"
              className="btn-ghost-pitch h-11 px-5 rounded-xl border border-white/15 bg-white/[.04] backdrop-blur text-[14px] font-bold text-fg inline-flex items-center gap-2"
            >
              <School className="w-4 h-4" />Registrar mi escuela
            </Link>
            <Link
              href="/auth/signin"
              className="btn-ghost-pitch h-11 px-5 rounded-xl border border-pitch/50 bg-pitch/10 text-[14px] font-bold text-pitch-300 inline-flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />Ingresar al Sistema
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative h-[900px] overflow-hidden">
        <Image src="/hero-stadium.jpg" alt="" fill className="object-cover object-center" priority />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg,#050B08 0%,rgba(5,11,8,.88) 36%,rgba(5,11,8,.35) 72%,rgba(5,11,8,.15) 100%)' }} />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink to-transparent" />
        <div className="absolute inset-0 pitch-lines" />

        <div className="relative max-w-[1200px] mx-auto px-6 pt-[180px]">
          <div className="max-w-[780px]">
            <div className="inline-flex items-center gap-2 h-8 px-3 rounded-full border border-pitch/40 bg-pitch/10 text-pitch-300 text-[12px] font-bold uppercase tracking-[0.16em] mb-7">
              ⚽ Sistema Integral de Gestión
            </div>
            <h1 className="font-display text-[80px] lg:text-[104px] leading-[0.9] tracking-[0.005em] text-fg">
              {heroTitulo?.titulo ? (
                <>{heroTitulo.titulo.split(heroTitulo.contenido || '')[0]}<span className="text-pitch" style={{ textShadow: '0 0 40px rgba(34,197,94,.45)' }}>{heroTitulo.contenido}</span>{heroTitulo.titulo.split(heroTitulo.contenido || '')[1]}</>
              ) : (
                <>Gestiona tu<br /><span className="text-pitch" style={{ textShadow: '0 0 40px rgba(34,197,94,.45)' }}>Escuela Deportiva</span><br />Online</>
              )}
            </h1>
            <p className="mt-7 text-[19px] leading-[1.6] text-fg max-w-[600px] [text-shadow:0_2px_12px_rgba(0,0,0,.9)]">
              {heroDesc?.contenido || 'Plataforma integral para la gestión de escuelas deportivas: alumnos, profesores, eventos, evaluaciones, finanzas y campeonatos. Una sola cuenta para administrar toda tu escuela.'}
            </p>
            <div className="mt-10 flex items-center gap-4">
              <Link
                href="/auth/signin"
                className="btn-pitch h-14 px-8 rounded-xl text-[16px] font-extrabold inline-flex items-center gap-3"
              >
                <LogIn className="w-5 h-5" />Acceder al Sistema<ArrowRight className="w-4 h-4 arrow-slide" />
              </Link>
              <Link
                href="/registro"
                className="btn-ghost-pitch h-14 px-7 rounded-xl border border-white/20 bg-white/[.05] backdrop-blur text-[16px] font-bold text-fg inline-flex items-center gap-3"
              >
                <School className="w-5 h-5" />Registrar mi escuela
              </Link>
            </div>
          </div>
        </div>

        {/* floating ball icon */}
        <div className="absolute right-[120px] top-[330px] floaty hidden lg:block">
          <div className="w-20 h-20 rounded-[22px] rotate-12 bg-pitch/15 border border-pitch/40 backdrop-blur flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,.35)]">
            <span className="text-pitch-300 text-3xl -rotate-12">⚽</span>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <section className="relative -mt-px border-y border-line bg-pitch overflow-hidden">
        <div className="marquee-strip flex w-max items-center gap-10 py-4 pl-10 font-display text-[28px] tracking-[0.04em] text-pitch-ink whitespace-nowrap">
          {[0, 1].map((rep) => (
            <span key={rep} className="flex items-center gap-10">
              {tickerItems.map((item) => (
                <span key={`${rep}-${item}`} className="flex items-center gap-10">
                  <span>{item}</span><span className="text-[18px]">⚽</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative bg-elev py-[104px] overflow-hidden">
        <Image src="/training-kids.jpg" alt="" fill className="object-cover opacity-[.14] object-right" />
        <div className="absolute inset-0 bg-gradient-to-r from-elev via-elev/95 to-elev/60" />
        <div className="relative max-w-[1200px] mx-auto px-6">
          <div className="flex items-center gap-4 mb-12">
            <span className="icon-tile w-12 h-12 rounded-[14px] bg-pitch flex items-center justify-center">
              <Activity className="w-5 h-5 text-pitch-ink" />
            </span>
            <h2 className="font-display text-[48px] lg:text-[64px] leading-none tracking-[0.01em]">
              {seccionTitulo?.titulo || 'Sistema Integral de Gestión'}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayFeatures.map((feature: any, index: number) => {
              const Icon = featureIcons[feature.icono || 'Target'] || Target;
              return (
                <article
                  key={feature.id || index}
                  className="card-hover relative rounded-[20px] bg-surface/90 backdrop-blur border border-line p-7 cursor-pointer group"
                >
                  <span className="absolute top-6 right-7 font-display text-[40px] leading-none text-white/[.06]">
                    {feature.num || String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="icon-tile w-14 h-14 rounded-[14px] bg-gradient-to-br from-pitch/30 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-pitch-300" />
                  </div>
                  <h3 className="mt-7 font-display text-[32px] leading-none tracking-[0.01em]">{feature.titulo}</h3>
                  <p className="mt-3 text-[15px] leading-[1.6] text-fg-2">{feature.contenido}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tagline band */}
      <section className="relative h-[360px] overflow-hidden">
        <Image src="/soccer-ball.jpg" alt="" fill className="object-cover object-[center_62%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        <div className="relative max-w-[1200px] mx-auto px-6 h-full flex items-center justify-between">
          <h2 className="font-display text-[48px] lg:text-[72px] leading-[0.92] max-w-[640px]">
            {contacto?.contenido ? (
              <>{contacto.contenido.split(' ').slice(0, -3).join(' ')} <span className="text-pitch">{contacto.contenido.split(' ').slice(-3).join(' ')}</span></>
            ) : (
              <>Formando campeones <span className="text-pitch">dentro y fuera del campo</span></>
            )}
          </h2>
          <Link
            href="/auth/signin"
            className="btn-ghost-pitch h-14 px-7 rounded-xl border border-white/20 bg-white/[.05] backdrop-blur text-[16px] font-bold text-fg inline-flex items-center gap-3 shrink-0"
          >
            <LogIn className="w-5 h-5" />Acceder al Sistema<ArrowRight className="w-4 h-4 arrow-slide" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink border-t border-line">
        <div className="max-w-[1200px] mx-auto px-6 h-[104px] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-pitch flex items-center justify-center">
              <Trophy className="w-4 h-4 text-pitch-ink" />
            </span>
            <span className="font-display text-[24px] leading-none tracking-[0.02em]">
              Escuelas Deportivas <span className="text-pitch-300">Online</span>
            </span>
          </Link>
          <p className="text-[14px] text-mute">
            © 2026 Escuelas Deportivas Online. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
