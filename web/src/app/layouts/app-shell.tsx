import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/app/layouts/sidebar'
import { TopHeader } from '@/app/layouts/top-header'
import { ShellProvider } from '@/app/layouts/shell-context'
import { GlobalSearch } from '@/features/search/components/global-search'

export function AppShell() {
  return (
    <ShellProvider>
      <div className="fixed inset-0 flex overflow-hidden bg-app-bg">
        <Sidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <TopHeader />
          <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain p-3 sm:p-4 lg:p-6">
            <div className="mx-auto w-full max-w-[1600px] min-w-0 pb-2">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      <GlobalSearch />
    </ShellProvider>
  )
}
