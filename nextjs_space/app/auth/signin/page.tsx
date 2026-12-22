'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Trophy, LogIn, IdCard, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, School, Headset, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function SignInPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ rut: '', clave: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const result = await signIn('credentials', {
        escuela: '',
        rut: formData.rut,
        clave: formData.clave,
        redirect: false,
      });
      if (result?.error) setError('RUT o clave incorrectos');
      else if (result?.ok) router.replace('/dashboard');
    } catch {
      setError('Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-ink text-fg font-sans">
      {/* Visual panel */}
      <aside className="relative hidden lg:block w-[680px] shrink-0 overflow-hidden">
        <Image src="/hero-stadium.jpg" alt="" fill className="object-cover object-[38%_center]" priority />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(5,11,8,.6) 0%,rgba(5,11,8,.1) 35%,rgba(5,11,8,.75) 72%,#050B08 100%)' }} />
        <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-r from-transparent to-ink" />
        <div className="absolute inset-0 pitch-lines" />
        <div className="absolute right-28 top-[300px] floaty">
          <div className="w-16 h-16 rounded-[18px] bg-pitch/15 border border-pitch/40 backdrop-blur flex items-center justify-center shadow-[0_0_36px_rgba(34,197,94,.35)]">
            <span className="text-pitch-300 text-2xl -rotate-12">⚽</span>
          </div>
        </div>
        <div className="relative h-full flex flex-col justify-between p-14">
          <Link href="/" className="flex items-center gap-3.5 group w-fit">
            <span className="relative pulse-ring w-12 h-12 rounded-full bg-pitch flex items-center justify-center shadow-[0_0_24px_rgba(34,197,94,.55)]">
              <Trophy className="w-6 h-6 text-pitch-ink group-hover:rotate-12 transition-transform" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[30px] tracking-[0.02em]">Escuelas Deportivas</span>
              <span className="block font-display text-[24px] tracking-[0.04em] text-pitch-300 mt-0.5">Online</span>
            </span>
          </Link>
          <h2 className="font-display text-[80px] leading-[0.9] max-w-[520px]">
            Formando campeones <span className="text-pitch">dentro y fuera del campo</span>
          </h2>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-6 lg:px-16 py-16">
        <div className="absolute top-28 right-24 w-[360px] h-[360px] rounded-full bg-pitch/10 blur-[120px] pointer-events-none hidden lg:block" />

        {/* Mobile brand */}
        <Link href="/" className="flex lg:hidden items-center gap-3 mb-10">
          <span className="w-11 h-11 rounded-full bg-pitch flex items-center justify-center">
            <Trophy className="w-5 h-5 text-pitch-ink" />
          </span>
          <span className="font-display text-[28px] leading-none">Escuelas Deportivas <span className="text-pitch-300">Online</span></span>
        </Link>

        <section className="relative w-full max-w-[460px] rounded-[24px] bg-surface border border-line p-8 lg:p-10 shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
          <div className="flex items-center gap-4">
            <span className="icon-tile w-14 h-14 rounded-[16px] bg-gradient-to-br from-[#34D670] to-pitch-600 flex items-center justify-center shadow-[0_12px_30px_-10px_rgba(34,197,94,.8)]">
              <LogIn className="w-6 h-6 text-pitch-ink" />
            </span>
            <h1 className="font-display text-[48px] lg:text-[56px] leading-none tracking-[0.01em]">Iniciar Sesión</h1>
          </div>
          <p className="mt-3 text-[15px] text-fg-2">Ingresa tus credenciales para acceder al sistema</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="rut" className="block text-[13px] font-semibold text-fg-2 mb-2">RUT</label>
              <div className="relative group">
                <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                <input
                  id="rut"
                  type="text"
                  placeholder="12345678-9"
                  value={formData.rut}
                  onChange={(e) => setFormData((p) => ({ ...p, rut: e.target.value }))}
                  required
                  disabled={isLoading}
                  className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-4 text-[15px] text-fg placeholder:text-mute outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 tabular-nums disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label htmlFor="clave" className="block text-[13px] font-semibold text-fg-2 mb-2">Clave</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                <input
                  id="clave"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Ingresa tu clave"
                  value={formData.clave}
                  onChange={(e) => setFormData((p) => ({ ...p, clave: e.target.value }))}
                  required
                  disabled={isLoading}
                  className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-12 text-[15px] text-fg placeholder:text-mute outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-mute hover:text-pitch-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-[14px] text-red-400 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-[11px]">!</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-pitch !mt-7 w-full h-14 rounded-xl text-[16px] font-extrabold inline-flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isLoading ? (
                <><span className="animate-spin">⚽</span> Ingresando…</>
              ) : (
                <>Ingresar<ArrowRight className="w-4 h-4 arrow-slide" /></>
              )}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-line space-y-3">
            <span className="group flex items-center justify-between rounded-xl px-4 h-12 bg-elev border border-line hover:border-pitch/50 transition-colors cursor-pointer">
              <span className="flex items-center gap-3 text-[14px] text-mute">
                <Headset className="w-4 h-4 text-fg-2 group-hover:text-pitch-300 transition-colors" />
                ¿Problemas para ingresar? <span className="font-semibold text-pitch-300">Contacta al coordinador</span>
              </span>
              <ChevronRight className="w-3 h-3 text-mute group-hover:translate-x-1 group-hover:text-pitch-300 transition" />
            </span>
            <Link
              href="/registro"
              className="group flex items-center justify-between rounded-xl px-4 h-12 bg-elev border border-line hover:border-pitch/50 transition-colors"
            >
              <span className="flex items-center gap-3 text-[14px] text-mute">
                <School className="w-4 h-4 text-fg-2 group-hover:text-pitch-300 transition-colors" />
                ¿Diriges una escuela? <span className="font-bold text-pitch-300">Regístrala aquí</span>
              </span>
              <ChevronRight className="w-3 h-3 text-mute group-hover:translate-x-1 group-hover:text-pitch-300 transition" />
            </Link>
          </div>
        </section>

        <Link href="/" className="group relative mt-7 inline-flex items-center gap-2 text-[14px] font-semibold text-mute hover:text-pitch-300 transition-colors">
          <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />Volver al inicio
        </Link>
      </main>
    </div>
  );
}
