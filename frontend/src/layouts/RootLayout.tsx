import { Outlet, ScrollRestoration } from 'react-router-dom'

/** Shared root: restores scroll position per history entry and scrolls to top on new pages. */
export function RootLayout() {
  return (
    <>
      <ScrollRestoration getKey={(location) => location.pathname} />
      <Outlet />
    </>
  )
}
