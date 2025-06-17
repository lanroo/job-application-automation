import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'

async function startApp() {
  try {
    console.log('Iniciando aplicação...')

    if (process.env.NODE_ENV === 'development') {
      console.log('Ambiente de desenvolvimento detectado, iniciando MSW...')
      const { worker } = await import('./mocks/browser')
      await worker.start({
        onUnhandledRequest: 'bypass',
      })
      console.log('MSW iniciado com sucesso')
    }

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
          retry: 1,
        },
      },
    })

    const rootElement = document.getElementById('root')
    if (!rootElement) {
      throw new Error('Elemento root não encontrado no DOM')
    }

    console.log('Renderizando aplicação...')
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </React.StrictMode>,
    )
    console.log('Aplicação renderizada com sucesso')
  } catch (error) {
    console.error('Erro ao iniciar a aplicação:', error)
  }
}

startApp()
