import { SERVER_COUNT_PAID_THRESHOLD } from '@/lib/billing'

export type HomeFaqItem = {
  question: string
  answer: string
}

export const homeFaqs: HomeFaqItem[] = [
  {
    question: 'What is StatRelay?',
    answer:
      'StatRelay is a stat dissemination platform for Discord bots. You send metrics to StatRelay once; we relay them to the bot listing sites you connect.',
  },
  {
    question: 'How do I get started?',
    answer:
      'Sign in with Discord, add your bot application ID, generate an API token, and post stats to your bot endpoint. Then connect the listing sites you use in the dashboard.',
  },
  {
    question: 'Which listing sites are supported?',
    answer:
      'Supported integrations depend on what is enabled in StatRelay. Request new listings from the dashboard if yours is not available yet.',
  },
  {
    question: 'Is there a free plan?',
    answer: `Yes. Bots under ${SERVER_COUNT_PAID_THRESHOLD} servers can relay on the free tier with one active bot at a time.`,
  },
  {
    question: 'When do I need StatRelay Pro?',
    answer: `Bots with ${SERVER_COUNT_PAID_THRESHOLD} or more servers require Pro for relays to run. You can manage billing from the dashboard.`,
  },
]
