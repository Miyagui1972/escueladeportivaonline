import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { SuperadminPanel } from '@/components/dashboards/superadmin-panel';

export default async function SuperadminPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/auth/signin');
  if (session.user.rol !== 'SUPERADMINISTRADOR') redirect('/dashboard');
  return <SuperadminPanel user={session.user} />;
}
