import { homeFaqs } from '@/lib/home-content'

import { HomeSection } from './home-section'

export function HomeFaq() {
  return (
    <HomeSection
      id="faq"
      title="FAQ"
      className="py-8 md:py-12"
    >
      <div className="w-full divide-y divide-border/60 rounded-xl border border-border/60 bg-background/80 backdrop-blur-sm">
        {homeFaqs.map(({ question, answer }) => (
          <details key={question} className="group px-6">
            <summary className="cursor-pointer list-none py-5 text-sm font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-4">
                {question}
                <span
                  className="text-muted-foreground transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </span>
            </summary>
            <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </HomeSection>
  )
}
