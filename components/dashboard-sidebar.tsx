import Link from "next/link"
import { DashboardNav } from "./dashboard-nav"

export function DashboardSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-sidebar-border bg-sidebar">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-sidebar-primary-foreground"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 22V12H15V22"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-lg font-display font-semibold text-sidebar-foreground">BrokerFlow</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <DashboardNav />
        </div>
        <div className="border-t border-sidebar-border p-4">
          <div className="rounded-lg bg-sidebar-accent p-4">
            <h4 className="text-sm font-display font-semibold text-sidebar-accent-foreground mb-1">Need help?</h4>
            <p className="text-xs text-sidebar-accent-foreground/70 mb-3">Check our documentation or contact support</p>
            <Link
              href="#"
              className="inline-flex items-center text-xs font-medium text-sidebar-primary hover:underline"
            >
              View docs →
            </Link>
          </div>
        </div>
      </div>
    </aside>
  )
}
