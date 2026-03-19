import { ArrowRight, BookOpenText, Flame, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

import { api } from '@/api/client'
import { EmptyState } from '@/components/EmptyState'
import { PostCard } from '@/components/PostCard'
import { SectionHeading } from '@/components/SectionHeading'

export function HomePage() {
  const [featuredPosts, setFeaturedPosts] = useState([])
  const [latestPosts, setLatestPosts] = useState([])
  const [categories, setCategories] = useState([])

  useEffect(() => {
    async function load() {
      const [featured, latest, categoryList] = await Promise.all([
        api.get('/posts', { params: { featured: true, page_size: 2 } }),
        api.get('/posts', { params: { page_size: 6 } }),
        api.get('/categories'),
      ])

      setFeaturedPosts(featured.data.items)
      setLatestPosts(latest.data.items)
      setCategories(categoryList.data)
    }

    load().catch(() => undefined)
  }, [])

  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-moss/65">
            Editorial publishing for modern teams
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-5xl leading-tight text-ink md:text-7xl">
            A blog platform built for thoughtful writing, trusted content, and sharp admin control.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/72">
            TeachBlog pairs a polished reader experience with a real FastAPI + React stack, secure auth,
            reviews, comments, image uploads, and a management console that stays usable as content grows.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/blog" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream">
              Explore stories
              <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="rounded-full border border-ink/10 px-6 py-3 text-sm font-semibold text-ink">
              Create account
            </Link>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] border border-ink/10 bg-white/70 p-5 shadow-editorial">
              <BookOpenText className="text-ember" />
              <p className="mt-4 text-3xl font-display text-ink">{latestPosts.length}+</p>
              <p className="mt-2 text-sm text-ink/70">Seeded editorials to explore from day one.</p>
            </div>
            <div className="rounded-[1.5rem] border border-ink/10 bg-white/70 p-5 shadow-editorial">
              <ShieldCheck className="text-ember" />
              <p className="mt-4 text-3xl font-display text-ink">JWT</p>
              <p className="mt-2 text-sm text-ink/70">Access and refresh tokens with admin protection.</p>
            </div>
            <div className="rounded-[1.5rem] border border-ink/10 bg-white/70 p-5 shadow-editorial">
              <Flame className="text-ember" />
              <p className="mt-4 text-3xl font-display text-ink">{categories.length}</p>
              <p className="mt-2 text-sm text-ink/70">Categories ready for filtering and discovery.</p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-ink p-8 text-cream shadow-editorial">
          <div className="absolute -right-10 top-0 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-56 w-56 rounded-full bg-ember/15 blur-3xl" />
          <div className="relative">
            <p className="text-xs uppercase tracking-[0.35em] text-cream/60">Why it works</p>
            <h2 className="mt-4 font-display text-4xl">Editorial front end, production-ready API.</h2>
            <div className="mt-8 space-y-5">
              {[
                'Separate backend and frontend folders with local dev setup.',
                'Posts, categories, tags, comments, reviews, contact, about, and admin APIs.',
                'Responsive reader experience designed around hierarchy and atmosphere.',
              ].map((item) => (
                <div key={item} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-cream/80">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <SectionHeading
          eyebrow="Featured"
          title="Front-page stories with a stronger editorial feel"
          description="Feature cards are larger, calmer, and intentionally spaced so the homepage reads like a publication instead of a generic dashboard."
        />
        <div className="mt-10 grid gap-8">
          {featuredPosts.length ? (
            featuredPosts.map((post) => <PostCard key={post.id} post={post} featured />)
          ) : (
            <EmptyState title="No featured stories yet" description="Seed data or publish a featured post from the admin panel to populate the homepage." />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <SectionHeading
          eyebrow="Latest"
          title="Recent publishing"
          description="New articles, reviews, and category-driven discovery stay visible without overwhelming the reader."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {latestPosts.slice(0, 3).map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  )
}
