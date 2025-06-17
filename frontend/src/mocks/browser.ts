import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

// Iniciar o service worker em desenvolvimento
if (process.env.NODE_ENV === 'development') {
  worker.start({
    onUnhandledRequest: 'bypass', // Ignorar requisições não mockadas
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  }).catch(console.error);
} 