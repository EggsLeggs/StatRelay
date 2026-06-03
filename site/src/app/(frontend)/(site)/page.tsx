import { HomeCta } from '@/components/marketing/home-cta'
import { HomeFaq } from '@/components/marketing/home-faq'
import { HomeHero } from '@/components/marketing/home-hero'
import { getRequestUser } from '@/lib/site-content'

export default async function HomePage() {
  const user = await getRequestUser()

  return (
    <div className="-my-12 flex flex-col md:-my-16">
      <section id="hero" className="py-10 md:py-14 lg:py-16">
        <HomeHero isAuthenticated={user != null} />
      </section>
      <HomeFaq />
      <HomeCta user={user} />
    </div>
  )
}
