import Link from 'next/link'
import { Github } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { siteLinks } from '@/lib/site-links'
import { cn } from '@/lib/utils'

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

type Props = {
  className?: string
}

export function SiteFooter({ className }: Props) {
  return (
    <footer className={cn('border-t border-border/60 bg-background/80 py-10', className)}>
      <div className="site-container flex flex-col gap-10 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-start sm:gap-x-24 md:gap-x-32 lg:gap-x-40">
        <div className="flex flex-col gap-3 text-sm text-muted-foreground">
          <div className="flex gap-2">
            <Button asChild variant="outline" size="icon" className="size-9 shrink-0 rounded-md">
              <a
                href={siteLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StatRelay on GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="icon" className="size-9 shrink-0 rounded-md">
              <a
                href={siteLinks.discord}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StatRelay on Discord"
              >
                <DiscordIcon className="h-4 w-4" />
              </a>
            </Button>
          </div>
          <p>
            {siteLinks.thinkHuman ? (
              <>
                StatRelay is managed by{' '}
                <a
                  href={siteLinks.thinkHuman}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  ThinkHuman Ltd
                </a>
                .
              </>
            ) : (
              <>StatRelay is managed by ThinkHuman Ltd.</>
            )}
          </p>
          <p>&copy; 2026 StatRelay. All rights reserved.</p>
        </div>

        <nav className="flex flex-col gap-3 text-sm" aria-labelledby="company-nav-label">
          <p id="company-nav-label" className="font-medium text-foreground">
            Company
          </p>
          <div className="flex flex-col gap-2 text-muted-foreground">
            <a
              href={siteLinks.discord}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground hover:underline"
            >
              Contact
            </a>
            <a
              href={siteLinks.thinkHuman}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground hover:underline"
            >
              ThinkHuman
            </a>
            <a
              href={siteLinks.gatekeeper}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground hover:underline"
            >
              Gatekeeper
            </a>
          </div>
        </nav>

        <nav className="flex flex-col gap-3 text-sm" aria-labelledby="legal-nav-label">
          <p id="legal-nav-label" className="font-medium text-foreground">
            Legal
          </p>
          <div className="flex flex-col gap-2 text-muted-foreground">
            <Link href="/terms" className="hover:text-foreground hover:underline">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-foreground hover:underline">
              Privacy
            </Link>
          </div>
        </nav>
      </div>
    </footer>
  )
}
