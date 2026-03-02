import { Head } from '@inertiajs/react'
import { PropsWithChildren } from 'react'
import { AppSidebar } from '@/components/app-sidebar'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { BreadcrumbStep } from '..'
import Breadcrumbs from '@/components/breadcrumbs'

type Props = PropsWithChildren<{ title?: string; breadcrumbs: BreadcrumbStep[] }>

export default function DashboardLayout({ children, title, breadcrumbs }: Props) {
  return (
    <>
      <Head title={title ? `${title} | Chatbot` : 'Chatbot'} />
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="sticky top-0 flex h-16 shrink-0 items-center gap-2 bg-white transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
              <Breadcrumbs steps={breadcrumbs} />
            </div>
          </header>

          <main>{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </>
  )
}
