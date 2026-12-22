'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Trophy, KeyRound, Lock, ShieldCheck, Eye, EyeOff, RotateCw, ArrowRight } from 'lucide-react';

export default function CambiarClavePage() {
  const [claveActual, setClaveActual] = useState('');
  const [claveNueva, setClaveNueva] = useState('');
  const [claveConfirm, setClaveConfirm] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showActual, setShowActual] = useState(false);
  const [showNueva, setShowNueva] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const strength = claveNueva.length >= 12 ? 4 : claveNueva.length >= 8 ? 3 : claveNueva.length >= 4 ? 2 : claveNueva.length > 0 ? 1 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (claveNueva.length < 8) { setError('La nueva clave debe tener al menos 8 caracteres.'); return; }
    if (claveNueva !== claveConfirm) { setError('Las claves no coinciden.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/usuario/cambiar-clave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claveActual, claveNueva }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Error al cambiar la clave.');
      else { setOk(true); setTimeout(() => signOut({ callbackUrl: '/auth/signin' }), 2000); }
    } catch { setError('Error de conexión.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-ink text-fg font-sans">
      {/* Visual panel */}
      <aside className="relative hidden lg:block w-[640px] shrink-0 overflow-hidden">
        <Image src="/soccer-ball.jpg" alt="" fill className="object-cover object-[center_60%]" priority />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(5,11,8,.55) 0%,rgba(5,11,8,.15) 40%,rgba(5,11,8,.75) 75%,#050B08 100%)' }} />
        <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-r from-transparent to-ink" />
        <div className="absolute inset-0 pitch-lines" />
        <div className="relative h-full flex flex-col justify-between p-14">
          <Link href="/" className="flex items-center gap-3 group w-fit">
            <span className="w-11 h-11 rounded-full bg-pitch flex items-center justify-center shadow-[0_0_24px_rgba(34,197,94,.55)]">
              <Trophy className="w-5 h-5 text-pitch-ink group-hover:rotate-12 transition-transform" />
            </span>
            <span className="font-display text-[28px] leading-none tracking-[0.02em]">Escuelas Deportivas <span className="text-pitch-300">Online</span></span>
          </Link>
          <h2 className="font-display text-[72px] leading-[0.9] max-w-[460px]">Formando campeones <span className="text-pitch">dentro y fuera del campo</span></h2>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex-1 flex items-center justify-center px-6 lg:px-16 py-16">
        <div className="absolute top-24 right-28 w-[360px] h-[360px] rounded-full bg-pitch/10 blur-[120px] pointer-events-none hidden lg:block" />

        {/* Mobile brand */}
        <div className="absolute top-6 left-6 lg:hidden">
          <Link href="/" className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-pitch flex items-center justify-center">
              <Trophy className="w-5 h-5 text-pitch-ink" />
            </span>
            <span className="font-display text-[24px] leading-none">EDO</span>
          </Link>
        </div>

        <section className="relative w-full max-w-[480px] rounded-[24px] bg-surface border border-line p-8 lg:p-10 shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
          {ok ? (
            <div className="text-center py-8">
              <div className="mx-auto w-16 h-16 rounded-full bg-pitch/20 flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8 text-pitch" />
              </div>
              <h1 className="font-display text-[48px] leading-none">¡Clave actualizada!</h1>
              <p className="mt-3 text-fg-2">Te redirigiremos para iniciar sesión nuevamente…</p>
            </div>
          ) : (
            <>
              <div className="icon-tile w-16 h-16 rounded-[16px] bg-gradient-to-br from-[#34D670] to-pitch-600 flex items-center justify-center shadow-[0_12px_30px_-10px_rgba(34,197,94,.8)]">
                <KeyRound className="w-7 h-7 text-pitch-ink" style={{ animation: 'keyturn 3s ease-in-out infinite' }} />
              </div>
              <h1 className="mt-7 font-display text-[48px] lg:text-[56px] leading-none tracking-[0.01em]">Cambia tu clave</h1>
              <p className="mt-2 text-[15px] leading-[1.55] text-fg-2">Por seguridad, debes definir una nueva clave antes de continuar.</p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="actual" className="block text-[13px] font-semibold text-fg-2 mb-2">Clave actual (temporal)</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                    <input id="actual" type={showActual ? 'text' : 'password'} value={claveActual}
                      onChange={(e) => setClaveActual(e.target.value)} required disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-12 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50" />
                    <button type="button" onClick={() => setShowActual(!showActual)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-mute hover:text-pitch-300 transition-colors">
                      {showActual ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="nueva" className="block text-[13px] font-semibold text-fg-2 mb-2">Nueva clave</label>
                  <div className="relative group">
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-pitch-300" />
                    <input id="nueva" type={showNueva ? 'text' : 'password'} value={claveNueva}
                      onChange={(e) => setClaveNueva(e.target.value)} required disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-12 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50" />
                    <button type="button" onClick={() => setShowNueva(!showNueva)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-mute hover:text-pitch-300 transition-colors">
                      {showNueva ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {claveNueva && (
                    <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((i) => (
                        <span key={i} className={`h-1.5 rounded-full ${i <= strength ? 'bg-pitch' : 'bg-surface-2'}`} />
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label htmlFor="confirmar" className="block text-[13px] font-semibold text-fg-2 mb-2">Confirmar nueva clave</label>
                  <div className="relative group">
                    <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                    <input id="confirmar" type={showConfirm ? 'text' : 'password'} value={claveConfirm}
                      onChange={(e) => setClaveConfirm(e.target.value)} required disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-12 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50" />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-mute hover:text-pitch-300 transition-colors">
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-[14px] text-red-400 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-[11px]">!</span>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="btn-pitch !mt-8 w-full h-14 rounded-xl text-[16px] font-extrabold inline-flex items-center justify-center gap-3 disabled:opacity-50">
                  {loading ? (
                    <><span className="animate-spin">⚽</span> Guardando…</>
                  ) : (
                    <><RotateCw className="w-5 h-5" />Actualizar clave<ArrowRight className="w-4 h-4 arrow-slide" /></>
                  )}
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
