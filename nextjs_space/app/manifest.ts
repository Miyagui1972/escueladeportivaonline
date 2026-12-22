import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Escuelas Deportivas Online',
    short_name: 'EDO',
    description: 'Plataforma integral de gestión para escuelas deportivas',
    start_url: '/',
    display: 'standalone',
    background_color: '#050B08',
    theme_color: '#050B08',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
