import { Outlet } from 'react-router-dom'

import PageTransition from '@/components/layout/PageTransition'

export default function App() {
  return (
    <PageTransition>
      <Outlet />
    </PageTransition>
  )
}
