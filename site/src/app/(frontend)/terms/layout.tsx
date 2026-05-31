import { LegalPageShell } from '@/components/legal/legal-page-shell'

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <LegalPageShell>{children}</LegalPageShell>
}
