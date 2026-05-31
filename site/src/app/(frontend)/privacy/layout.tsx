import { LegalPageShell } from '@/components/legal/legal-page-shell'

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <LegalPageShell>{children}</LegalPageShell>
}
