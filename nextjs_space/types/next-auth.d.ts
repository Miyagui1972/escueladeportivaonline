
import NextAuth, { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      rut?: string;
      rol?: string;
      escuelaId?: string;
      usuarioId?: string;
      escuela?: string;
      debeCambiarClave?: boolean;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
    rut?: string;
    rol?: string;
    escuelaId?: string;
    usuarioId?: string;
    escuela?: string;
    debeCambiarClave?: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    sub?: string;
    name?: string | null;
    email?: string | null;
    picture?: string | null;
    rut?: string;
    rol?: string;
    escuelaId?: string;
    usuarioId?: string;
    escuela?: string;
    debeCambiarClave?: boolean;
  }
}
