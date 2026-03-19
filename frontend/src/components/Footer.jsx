import { Link } from 'react-router-dom'

import { BrandLogo } from '@/components/BrandLogo'

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo
            inverted
            title="TeachBlog"
            subtitle="Editorial Publishing System"
            className="w-fit"
          />
          <p className="mt-4 max-w-md text-sm leading-7 text-cream/75">
            A professional blog platform built for editorial storytelling, practical software writing, and modern team publishing.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cream/60">Explore</p>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link to="/">Home</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cream/60">Access</p>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/profile">Profile</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
