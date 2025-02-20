import { SidebarNav } from '@/components/sidebar-nav'
import { Button } from '@/components/ui/button'

export default async function Layout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-gray-100/40 lg:block">
        <SidebarNav items={[]} />
        <div className="absolute bottom-4 left-4 right-4">
          <div className="text-sm text-muted-foreground">
            Need some help?
            <Button variant="link" className="px-2 text-sm">
              Drop us a word
            </Button>
          </div>
        </div>
      </div>
      {children}
    </div>
  )
}
