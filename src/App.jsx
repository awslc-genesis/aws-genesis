import { Outlet } from 'react-router'

import PageTransition from '@/components/layout/PageTransition'

export default function App() {
  return (
    <PageTransition>
      <Outlet />
    </PageTransition>
  )
}
