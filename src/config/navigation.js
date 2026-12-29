// Site pages, shared by the menu and the footer.
export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Team', to: '/team' },
  { label: 'Events', to: '/events' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' },
]

// The footer already has a dedicated Join button.
export const MENU_LINKS = [...NAV_LINKS, { label: 'Join', to: '/join' }]
