'use client';

import { useEffect, useState, useCallback } from 'react';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  ShieldCheck, LogOut, FileText, CheckCircle2, XCircle, Clock, Building2, RefreshCw, Trophy, LayoutDashboard,
} from 'lucide-react';
import Image from 'next/image';

interface Solicitud {
  id: string;
  codigoKey: string;
  nombreEscuela: string;
  nombreEncargado: string;
  rutEncargado: string;
  emailEncargado: string;
  telefonoEncargado: string | null;
  docConstitucion: string | null;
  docCarnet: string | null;
  estado: 'PENDIENTE' | 'VERIFICACION_MANUAL' | 'APROBADA' | 'RECHAZADA';
  identidadVerificada: boolean;
  fechaSolicitud: string;
}

const estadoConfig: Record<string, { label: string; dotClass: string; bgClass: string; icon: any }> = {
  PENDIENTE: { label: 'Pendiente', dotClass: 'bg-yellow-400', bgClass: 'bg-yellow-400/12 text-yellow-300', icon: Clock },
  VERIFICACION_MANUAL: { label: 'Verificación manual', dotClass: 'bg-yellow-400', bgClass: 'bg-yellow-400/12 text-yellow-300', icon: Clock },
  APROBADA: { label: 'Aprobada', dotClass: 'bg-pitch', bgClass: 'bg-pitch/12 text-pitch-300', icon: CheckCircle2 },
  RECHAZADA: { label: 'Rechazada', dotClass: 'bg-red-400', bgClass: 'bg-red-400/12 text-red-300', icon: XCircle },
};

export function SuperadminPanel({ user }: { user: any }) {
  const { toast } = useToast();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [seleccion, setSeleccion] = useState<Solicitud | null>(null);
  const [accion, setAccion] = useState<'APROBAR' | 'RECHAZAR' | null>(null);
  const [notas, setNotas] = useState('');
  const [identidadVerificada, setIdentidadVerificada] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/solicitudes');
      const data = await res.json();
      if (res.ok) setSolicitudes(data.solicitudes || []);
    } catch {
      toast({ title: 'Error', description: 'No se pudieron cargar las solicitudes', variant: 'destructive' });
    } finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { cargar(); }, [cargar]);

  const verDocumento = async (id: string, tipo: 'constitucion' | 'carnet') => {
    try {
      const res = await fetch(`/api/solicitudes/${id}/documento?tipo=${tipo}`);
      const data = await res.json();
      if (res.ok && data.url) window.open(data.url, '_blank');
      else toast({ title: 'Sin documento', description: data.error || 'No disponible', variant: 'destructive' });
    } catch {
      toast({ title: 'Error', description: 'No se pudo abrir el documento', variant: 'destructive' });
    }
  };

  const abrir = (s: Solicitud, a: 'APROBAR' | 'RECHAZAR') => {
    setSeleccion(s); setAccion(a); setNotas(''); setIdentidadVerificada(s.identidadVerificada);
  };

  const confirmar = async () => {
    if (!seleccion || !accion) return;
    setProcesando(true);
    try {
      const res = await fetch(`/api/solicitudes/${seleccion.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion, notasRevision: notas, identidadVerificada }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Error', description: data.error || 'No se pudo procesar', variant: 'destructive' });
      } else if (accion === 'APROBAR') {
        toast({ title: 'Escuela aprobada', description: `Credenciales enviadas a ${seleccion.emailEncargado}. Clave temporal: ${data.claveTemporal}` });
        setSeleccion(null); setAccion(null); cargar();
      } else {
        toast({ title: 'Solicitud rechazada' });
        setSeleccion(null); setAccion(null); cargar();
      }
    } catch {
      toast({ title: 'Error', description: 'Error de conexión', variant: 'destructive' });
    } finally { setProcesando(false); }
  };

  const pendientes = solicitudes.filter((s) => s.estado === 'PENDIENTE' || s.estado === 'VERIFICACION_MANUAL');

  return (
    <div className="min-h-screen bg-ink text-fg font-sans">
      {/* Header */}
      <header className="bg-elev border-b border-line">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-pitch flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-pitch-ink" />
            </span>
            <div>
              <h1 className="text-[16px] font-bold text-fg leading-tight">Superadministración</h1>
              <p className="text-[12px] text-mute">Escuelas Deportivas Online</p>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="btn-ghost-pitch h-10 px-4 rounded-xl border border-line-2 text-[13px] font-bold text-fg-2 inline-flex items-center gap-2">
            <LogOut className="w-4 h-4" />Salir
          </button>
        </div>
      </header>

      {/* Page banner */}
      <div className="relative h-[140px] overflow-hidden">
        <Image src="/soccer-ball.jpg" alt="" fill className="object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="relative max-w-[1200px] mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="icon-tile w-12 h-12 rounded-[14px] bg-pitch flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-pitch-ink" />
            </span>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-mute">Superadmin</p>
              <h2 className="font-display text-[40px] leading-none">Solicitudes de Registro</h2>
            </div>
          </div>
          <button onClick={cargar} disabled={loading} className="btn-ghost-pitch h-10 px-4 rounded-xl border border-line-2 text-[13px] font-bold text-fg-2 inline-flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />Actualizar
          </button>
        </div>
      </div>

      <main className="max-w-[1200px] mx-auto px-6 py-8">
        <p className="text-mute text-[14px] mb-6">{pendientes.length} pendiente(s) de revisión</p>

        {loading ? (
          <p className="text-mute">Cargando…</p>
        ) : solicitudes.length === 0 ? (
          <div className="rounded-[20px] bg-surface border border-line p-12 text-center">
            <div className="icon-tile w-[72px] h-[72px] rounded-[14px] bg-gradient-to-br from-pitch/25 to-pitch/5 ring-1 ring-pitch/30 flex items-center justify-center mx-auto floaty">
              <Building2 className="w-8 h-8 text-pitch-300" />
            </div>
            <p className="mt-6 text-[18px] font-bold text-fg">Aún no hay solicitudes</p>
            <p className="mt-1 text-mute">Las solicitudes de registro aparecerán aquí.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {solicitudes.map((s) => {
              const cfg = estadoConfig[s.estado];
              return (
                <div key={s.id} className="rounded-[20px] bg-surface border border-line p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-[18px] font-bold text-fg">{s.nombreEscuela}</h3>
                      <p className="text-[13px] text-mute">Código: {s.codigoKey}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[12px] font-bold ${cfg.bgClass}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />{cfg.label}
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-[14px] text-fg-2 mb-4">
                    <p><span className="text-mute">Encargado:</span> {s.nombreEncargado}</p>
                    <p><span className="text-mute">RUT:</span> {s.rutEncargado}</p>
                    <p><span className="text-mute">Email:</span> {s.emailEncargado}</p>
                    <p><span className="text-mute">Teléfono:</span> {s.telefonoEncargado || '—'}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button disabled={!s.docConstitucion} onClick={() => verDocumento(s.id, 'constitucion')}
                      className="btn-ghost-pitch h-9 px-3 rounded-lg border border-line-2 text-[13px] font-bold text-fg-2 inline-flex items-center gap-1.5 disabled:opacity-30">
                      <FileText className="w-3.5 h-3.5" />Constitución
                    </button>
                    <button disabled={!s.docCarnet} onClick={() => verDocumento(s.id, 'carnet')}
                      className="btn-ghost-pitch h-9 px-3 rounded-lg border border-line-2 text-[13px] font-bold text-fg-2 inline-flex items-center gap-1.5 disabled:opacity-30">
                      <FileText className="w-3.5 h-3.5" />Carnet
                    </button>
                  </div>
                  {(s.estado === 'PENDIENTE' || s.estado === 'VERIFICACION_MANUAL') && (
                    <div className="flex gap-2 pt-4 mt-4 border-t border-line">
                      <button onClick={() => abrir(s, 'APROBAR')}
                        className="btn-pitch h-9 px-4 rounded-lg text-[13px] font-bold inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />Aprobar
                      </button>
                      <button onClick={() => abrir(s, 'RECHAZAR')}
                        className="h-9 px-4 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-red-500/20 transition">
                        <XCircle className="w-3.5 h-3.5" />Rechazar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Dialog open={!!seleccion} onOpenChange={(o) => { if (!o) { setSeleccion(null); setAccion(null); } }}>
        <DialogContent className="bg-surface border-line text-fg">
          <DialogHeader>
            <DialogTitle className="font-display text-[32px]">
              {accion === 'APROBAR' ? 'Aprobar solicitud' : 'Rechazar solicitud'}
            </DialogTitle>
            <DialogDescription className="text-fg-2">
              {seleccion?.nombreEscuela} — {seleccion?.nombreEncargado}
            </DialogDescription>
          </DialogHeader>
          {accion === 'APROBAR' && (
            <div className="rounded-xl bg-pitch/10 border border-pitch/30 px-4 py-3 text-[14px] text-pitch-300">
              Se creará la escuela y un usuario Coordinador con una clave temporal. El encargado recibirá las credenciales por correo y deberá cambiar la clave en su primer ingreso.
            </div>
          )}
          {accion === 'APROBAR' && (
            <label className="flex items-center gap-2 text-[14px] text-fg-2">
              <input type="checkbox" checked={identidadVerificada} onChange={(e) => setIdentidadVerificada(e.target.checked)}
                className="rounded border-line-2 bg-elev text-pitch focus:ring-pitch" />
              Identidad verificada (las firmas del documento coinciden con el carnet)
            </label>
          )}
          <Textarea placeholder="Notas de revisión (opcional)" value={notas} onChange={(e) => setNotas(e.target.value)}
            className="bg-elev border-line-2 text-fg placeholder:text-mute" />
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSeleccion(null); setAccion(null); }} disabled={procesando}
              className="border-line-2 text-fg-2 hover:bg-surface-2">Cancelar</Button>
            <Button onClick={confirmar} disabled={procesando}
              className={accion === 'APROBAR' ? 'btn-pitch text-pitch-ink font-bold' : 'bg-red-600 hover:bg-red-700 text-white'}>
              {procesando ? 'Procesando…' : accion === 'APROBAR' ? 'Confirmar aprobación' : 'Confirmar rechazo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
