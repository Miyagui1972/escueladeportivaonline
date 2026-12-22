'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trophy, CloudUpload, CheckCircle2, School, User, IdCard, Mail, Phone, FileSignature, ArrowRight, ArrowLeft } from 'lucide-react';

export default function RegistroPage() {
  const [form, setForm] = useState({
    nombreEscuela: '', nombreEncargado: '', rutEncargado: '',
    emailEncargado: '', telefonoEncargado: '',
  });
  const [docConstitucion, setDocConstitucion] = useState<File | null>(null);
  const [docCarnet, setDocCarnet] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState<{ codigoKey: string; estado: string } | null>(null);

  const subirArchivo = async (file: File, tipo: string): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('tipo', tipo);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al subir documento');
    return data.cloud_storage_path;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.nombreEscuela || !form.nombreEncargado || !form.rutEncargado || !form.emailEncargado) {
      setError('Completa todos los campos obligatorios.');
      return;
    }
    setLoading(true);
    try {
      let keyConstitucion = '';
      let keyCarnet = '';
      if (docConstitucion) keyConstitucion = await subirArchivo(docConstitucion, 'constitucion');
      if (docCarnet) keyCarnet = await subirArchivo(docCarnet, 'carnet');
      const res = await fetch('/api/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, docConstitucion: keyConstitucion, docCarnet: keyCarnet }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Error al enviar la solicitud.');
      else setExito({ codigoKey: data.codigoKey, estado: data.estado });
    } catch (err: any) {
      setError(err.message || 'Error al procesar la solicitud.');
    } finally {
      setLoading(false);
    }
  };

  if (exito) {
    return (
      <div className="min-h-screen bg-ink text-fg flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-[24px] bg-surface border border-line p-10 shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)] text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-pitch/20 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8 text-pitch" />
          </div>
          <h1 className="font-display text-[48px] leading-none">¡Solicitud enviada!</h1>
          <p className="mt-2 text-fg-2">Hemos recibido tu solicitud de registro.</p>
          <div className="mt-6 bg-elev rounded-xl p-4 border border-line">
            <p className="text-[13px] text-mute">Código de seguimiento</p>
            <p className="text-[24px] font-display text-pitch">{exito.codigoKey}</p>
          </div>
          <p className="mt-4 text-[14px] text-fg-2">
            {exito.estado === 'VERIFICACION_MANUAL'
              ? 'Como no adjuntaste los documentos legales, un administrador verificará tu identidad manualmente y te enviará por correo las credenciales iniciales de acceso.'
              : 'Un administrador revisará tus documentos. Cuando tu identidad sea verificada, recibirás por correo las credenciales iniciales para ingresar.'}
          </p>
          <Link href="/" className="btn-ghost-pitch mt-6 inline-flex h-12 px-6 rounded-xl border border-line-2 text-fg font-bold items-center gap-2">
            <ArrowLeft className="w-4 h-4" />Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-ink text-fg font-sans">
      {/* Visual panel */}
      <aside className="relative hidden lg:block w-[600px] shrink-0 overflow-hidden">
        <Image src="/training-kids.jpg" alt="" fill className="object-cover object-[46%_center]" priority />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(5,11,8,.7) 0%,rgba(5,11,8,.25) 30%,rgba(5,11,8,.8) 62%,#050B08 100%)' }} />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-r from-transparent to-ink" />
        <div className="absolute inset-0 pitch-lines" />
        <div className="relative h-full flex flex-col justify-between p-14">
          <Link href="/" className="flex items-center gap-3 group w-fit">
            <span className="relative pulse-ring w-11 h-11 rounded-full bg-pitch flex items-center justify-center shadow-[0_0_24px_rgba(34,197,94,.55)]">
              <Trophy className="w-5 h-5 text-pitch-ink group-hover:rotate-12 transition-transform" />
            </span>
            <span className="font-display text-[28px] leading-none tracking-[0.02em]">Escuelas Deportivas <span className="text-pitch-300">Online</span></span>
          </Link>
          <div>
            <p className="font-display text-[40px] leading-[0.95] max-w-[440px]">
              Para dar de alta tu escuela debes acreditar tu identidad como <span className="text-pitch">encargado.</span>
            </p>
            <ul className="mt-8 space-y-3 max-w-[460px]">
              <li className="flex items-start gap-4 rounded-2xl bg-ink/60 backdrop-blur border border-line p-4">
                <span className="icon-tile w-10 h-10 shrink-0 rounded-[12px] bg-pitch/15 ring-1 ring-pitch/30 flex items-center justify-center">
                  <FileSignature className="w-4 h-4 text-pitch-300" />
                </span>
                <span className="text-[15px] leading-[1.5] text-fg-2 pt-0.5">Adjunta el documento de constitución (acta fundacional con firmas legales) y tu carnet de identidad.</span>
              </li>
              <li className="flex items-start gap-4 rounded-2xl bg-ink/60 backdrop-blur border border-line p-4">
                <span className="icon-tile w-10 h-10 shrink-0 rounded-[12px] bg-white/[.06] ring-1 ring-white/10 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-fg-2" />
                </span>
                <span className="text-[15px] leading-[1.5] text-fg-2 pt-0.5">Si no puedes adjuntarlos ahora, un administrador verificará tu caso y te enviará las credenciales por correo.</span>
              </li>
            </ul>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex-1 px-6 lg:px-16 py-10 lg:py-14">
        <div className="absolute top-20 right-24 w-[380px] h-[380px] rounded-full bg-pitch/10 blur-[120px] pointer-events-none hidden lg:block" />

        {/* Mobile brand */}
        <Link href="/" className="flex lg:hidden items-center gap-3 mb-8">
          <span className="w-11 h-11 rounded-full bg-pitch flex items-center justify-center">
            <Trophy className="w-5 h-5 text-pitch-ink" />
          </span>
          <span className="font-display text-[28px] leading-none">Escuelas Deportivas <span className="text-pitch-300">Online</span></span>
        </Link>

        <section className="relative max-w-[640px] mx-auto rounded-[24px] bg-surface border border-line p-8 lg:p-10 shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
          <div className="flex items-center gap-4">
            <span className="icon-tile w-14 h-14 rounded-[16px] bg-gradient-to-br from-[#34D670] to-pitch-600 flex items-center justify-center shadow-[0_12px_30px_-10px_rgba(34,197,94,.8)]">
              <School className="w-6 h-6 text-pitch-ink" />
            </span>
            <h1 className="font-display text-[40px] lg:text-[56px] leading-none tracking-[0.01em]">Registrar mi escuela</h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-8">
            {/* 1 Escuela */}
            <fieldset className="space-y-4">
              <legend className="flex items-center gap-2.5 mb-4 text-[12px] font-bold uppercase tracking-[0.16em] text-mute">
                <span className="w-6 h-6 rounded-full bg-pitch/15 text-pitch-300 text-[11px] flex items-center justify-center"><School className="w-3 h-3" /></span>Escuela
              </legend>
              <div>
                <label htmlFor="nombreEscuela" className="block text-[13px] font-semibold text-fg-2 mb-2">Nombre de la escuela <span className="text-pitch-300">*</span></label>
                <div className="relative group">
                  <School className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                  <input id="nombreEscuela" value={form.nombreEscuela} onChange={(e) => setForm({ ...form, nombreEscuela: e.target.value })} required disabled={loading}
                    className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-4 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50" />
                </div>
              </div>
            </fieldset>

            {/* 2 Encargado */}
            <fieldset className="space-y-4">
              <legend className="flex items-center gap-2.5 mb-4 text-[12px] font-bold uppercase tracking-[0.16em] text-mute">
                <span className="w-6 h-6 rounded-full bg-pitch/15 text-pitch-300 text-[11px] flex items-center justify-center"><User className="w-3 h-3" /></span>Encargado
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="nombreEncargado" className="block text-[13px] font-semibold text-fg-2 mb-2">Nombre del encargado <span className="text-pitch-300">*</span></label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                    <input id="nombreEncargado" value={form.nombreEncargado} onChange={(e) => setForm({ ...form, nombreEncargado: e.target.value })} required disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-4 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50" />
                  </div>
                </div>
                <div>
                  <label htmlFor="rutEncargado" className="block text-[13px] font-semibold text-fg-2 mb-2">RUT del encargado <span className="text-pitch-300">*</span></label>
                  <div className="relative group">
                    <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                    <input id="rutEncargado" placeholder="12345678-9" value={form.rutEncargado} onChange={(e) => setForm({ ...form, rutEncargado: e.target.value })} required disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-4 text-[15px] text-fg placeholder:text-mute outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 tabular-nums disabled:opacity-50" />
                  </div>
                </div>
                <div>
                  <label htmlFor="emailEncargado" className="block text-[13px] font-semibold text-fg-2 mb-2">Email <span className="text-pitch-300">*</span></label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                    <input id="emailEncargado" type="email" value={form.emailEncargado} onChange={(e) => setForm({ ...form, emailEncargado: e.target.value })} required disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-4 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 disabled:opacity-50" />
                  </div>
                </div>
                <div>
                  <label htmlFor="telefonoEncargado" className="block text-[13px] font-semibold text-fg-2 mb-2">Teléfono</label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-pitch-300 transition-colors" />
                    <input id="telefonoEncargado" value={form.telefonoEncargado} onChange={(e) => setForm({ ...form, telefonoEncargado: e.target.value })} disabled={loading}
                      className="w-full h-12 rounded-xl bg-elev border border-line-2 pl-11 pr-4 text-[15px] text-fg outline-none transition focus:border-pitch focus:ring-4 focus:ring-pitch/15 tabular-nums disabled:opacity-50" />
                  </div>
                </div>
              </div>
            </fieldset>

            {/* 3 Documentos */}
            <fieldset>
              <legend className="flex items-center gap-2.5 mb-4 text-[12px] font-bold uppercase tracking-[0.16em] text-mute">
                <span className="w-6 h-6 rounded-full bg-pitch/15 text-pitch-300 text-[11px] flex items-center justify-center"><FileSignature className="w-3 h-3" /></span>Documentos
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label htmlFor="docConstitucion" className="cursor-pointer rounded-2xl border border-dashed border-line-2 bg-elev p-5 flex flex-col gap-4 hover:border-pitch hover:bg-pitch/5 transition group">
                  <span className="icon-tile w-12 h-12 rounded-[14px] bg-gradient-to-br from-pitch/30 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center">
                    <FileSignature className="w-5 h-5 text-pitch-300" />
                  </span>
                  <span className="text-[14px] font-semibold leading-[1.4] text-fg">
                    Documento de constitución
                    <span className="block text-[12px] font-medium text-mute mt-0.5">
                      {docConstitucion ? docConstitucion.name : 'PDF/imagen'}
                    </span>
                  </span>
                  <span className="btn-ghost-pitch inline-flex w-fit items-center gap-2 h-9 px-3.5 rounded-lg border border-line-2 text-[13px] font-bold text-fg-2">
                    <CloudUpload className="w-3 h-3" />Seleccionar archivo
                  </span>
                  <input id="docConstitucion" type="file" accept=".pdf,image/*" onChange={(e) => setDocConstitucion(e.target.files?.[0] || null)} disabled={loading} className="hidden" />
                </label>
                <label htmlFor="docCarnet" className="cursor-pointer rounded-2xl border border-dashed border-line-2 bg-elev p-5 flex flex-col gap-4 hover:border-pitch hover:bg-pitch/5 transition group">
                  <span className="icon-tile w-12 h-12 rounded-[14px] bg-gradient-to-br from-pitch/30 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center">
                    <IdCard className="w-5 h-5 text-pitch-300" />
                  </span>
                  <span className="text-[14px] font-semibold leading-[1.4] text-fg">
                    Carnet de identidad del encargado
                    <span className="block text-[12px] font-medium text-mute mt-0.5">
                      {docCarnet ? docCarnet.name : 'PDF/imagen'}
                    </span>
                  </span>
                  <span className="btn-ghost-pitch inline-flex w-fit items-center gap-2 h-9 px-3.5 rounded-lg border border-line-2 text-[13px] font-bold text-fg-2">
                    <CloudUpload className="w-3 h-3" />Seleccionar archivo
                  </span>
                  <input id="docCarnet" type="file" accept=".pdf,image/*" onChange={(e) => setDocCarnet(e.target.files?.[0] || null)} disabled={loading} className="hidden" />
                </label>
              </div>
            </fieldset>

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-[14px] text-red-400 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-[11px]">!</span>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="btn-pitch w-full h-14 rounded-xl text-[16px] font-extrabold inline-flex items-center justify-center gap-3 disabled:opacity-50">
              {loading ? (
                <><span className="animate-spin">⚽</span> Enviando solicitud…</>
              ) : (
                <><CloudUpload className="w-5 h-5" />Enviar solicitud</>
              )}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-line text-center">
            <Link href="/auth/signin" className="group inline-flex items-center gap-2 text-[14px] text-mute hover:text-pitch-300 transition-colors">
              ¿Ya tienes cuenta? <span className="font-bold text-pitch-300">Inicia sesión</span>
              <ArrowRight className="w-3 h-3 text-pitch-300 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
