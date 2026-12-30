import React from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { PracticeProvider } from './context/PracticeProvider'
import { router } from './router'
import './styles/index.css'
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, retry: 1, refetchOnWindowFocus: false } },
})
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <PracticeProvider>
        <RouterProvider router={router} />
      </PracticeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
