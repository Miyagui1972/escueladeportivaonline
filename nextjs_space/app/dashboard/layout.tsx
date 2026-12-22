import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/auth/signin');
  }
  // Forzar cambio de clave en el primer ingreso
  if (session.user.debeCambiarClave) {
    redirect('/cambiar-clave');
  }
  return <>{children}</>;
}
