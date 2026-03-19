import { RouterProvider } from 'react-router-dom'

import { ConfirmDialog } from '@/components/ConfirmDialog'
import { SiteAssistDock } from '@/components/SiteAssistDock'
import { ToastViewport } from '@/components/ToastViewport'
import { router } from '@/routes/AppRouter'

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastViewport />
      <ConfirmDialog />
      <SiteAssistDock />
    </>
  )
}

export default App
