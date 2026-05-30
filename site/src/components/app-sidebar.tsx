'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Atom,
  BookOpen,
  CircleHelp,
  CreditCard,
  LayoutGrid,
  PanelLeft,
  PanelLeftClose,
  ScrollText,
  SquareArrowOutUpRight,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'

import { RecentBotsNav } from '@/components/recent-bots-nav'
import { UserMenu } from '@/components/user-menu'
import { Kbd } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const iconClass =
  'h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-110'

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  shortcut?: string
  external?: boolean
  disabled?: boolean
}

type Props = {
  userName: string
  userEmail: string
  userAvatar?: string | null
}

const primaryNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid, shortcut: 'd' },
  { href: '/dashboard/logs', label: 'Logs', icon: ScrollText, shortcut: 'l' },
]

const docsNav: NavItem[] = [{ href: '/dashboard/docs', label: 'Docs', icon: BookOpen }]

const settingsNav: NavItem[] = [
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  {
    href: '/dashboard/integration-request',
    label: 'Request Integration',
    icon: CircleHelp,
    shortcut: 'i',
  },
]

const shortcutRoutes: Record<string, string> = {
  d: '/dashboard',
  l: '/dashboard/logs',
  i: '/dashboard/integration-request',
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') {
    return pathname === '/dashboard'
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

function NavLink({
  item,
  pathname,
  collapsed,
}: {
  item: NavItem
  pathname: string
  collapsed: boolean
}) {
  const active = !item.disabled && isActive(pathname, item.href)
  const className = cn(
    'group flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors',
    collapsed ? 'justify-center' : 'w-full',
    item.disabled
      ? 'cursor-not-allowed text-muted-foreground/50'
      : active
        ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
  )

  const content = (
    <>
      <item.icon className={iconClass} />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.external ? (
            <SquareArrowOutUpRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/50" />
          ) : item.shortcut ? (
            <Kbd className="ml-auto uppercase opacity-0 transition-opacity group-hover:opacity-100">
              {item.shortcut}
            </Kbd>
          ) : null}
        </>
      )}
    </>
  )

  if (item.disabled) {
    return (
      <span title={collapsed ? item.label : undefined} className={className} aria-disabled="true">
        {content}
      </span>
    )
  }

  if (item.external) {
    return (
      <Link
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        title={collapsed ? item.label : undefined}
        className={className}
      >
        {content}
      </Link>
    )
  }

  return (
    <Link
      href={item.href}
      title={collapsed ? `${item.label}${item.shortcut ? ` (${item.shortcut})` : ''}` : undefined}
      className={className}
    >
      {content}
    </Link>
  )
}

export function AppSidebar({ userName, userEmail, userAvatar }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isTypingTarget(e.target)) return

      const href = shortcutRoutes[e.key.toLowerCase()]
      if (href) {
        e.preventDefault()
        router.push(href)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [router])

  return (
    <aside
      className={cn(
        'flex h-full shrink-0 flex-col bg-sidebar transition-all max-md:border-r max-md:border-sidebar-border',
        collapsed ? 'w-14' : 'w-64',
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 p-2',
          collapsed ? 'justify-center' : 'justify-between pb-4',
        )}
      >
        {!collapsed && (
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-2 text-sm font-bold tracking-tight text-sidebar-foreground"
          >
            <Atom className="h-5 w-5" />
            StatRelay
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className={cn(
            'group rounded text-muted-foreground hover:bg-sidebar-accent',
            collapsed ? '' : 'ml-auto',
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeft className={iconClass} />
          ) : (
            <PanelLeftClose className={iconClass} />
          )}
        </button>
      </div>

      {!collapsed && <Separator className="mx-2 bg-sidebar-border" />}

      <nav className="flex flex-1 flex-col gap-1 px-2 py-2">
        {primaryNav.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} />
        ))}

        {docsNav.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} />
        ))}

        {!collapsed && (
          <p className="mb-1 mt-4 px-2 text-xs font-semibold tracking-wide text-muted-foreground">
            Settings
          </p>
        )}

        {settingsNav.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} />
        ))}

        <RecentBotsNav collapsed={collapsed} />
      </nav>

      <div className="px-2 pt-2 pb-2">
        <UserMenu
          userName={userName}
          userEmail={userEmail}
          userAvatar={userAvatar}
          collapsed={collapsed}
        />
      </div>
    </aside>
  )
}
