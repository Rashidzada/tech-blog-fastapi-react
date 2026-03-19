import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { api } from '@/api/client'
import { EmptyState } from '@/components/EmptyState'
import { PostCard } from '@/components/PostCard'
import { SectionHeading } from '@/components/SectionHeading'

export function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [posts, setPosts] = useState([])
  const [meta, setMeta] = useState({ page: 1, pages: 1 })
  const [categories, setCategories] = useState([])
  const [searchValue, setSearchValue] = useState(searchParams.get('search') || '')

  const page = Number(searchParams.get('page') || 1)
  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data)).catch(() => undefined)
  }, [])

  useEffect(() => {
    async function loadPosts() {
      const { data } = await api.get('/posts', {
        params: {
          page,
          search: search || undefined,
          category: category || undefined,
        },
      })
      setPosts(data.items)
      setMeta(data.meta)
    }

    loadPosts().catch(() => undefined)
  }, [page, search, category])

  function updateParams(next) {
    const params = new URLSearchParams(searchParams)

    Object.entries(next).forEach(([key, value]) => {
      if (!value || value === 'all') {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    })

    if (!next.page) {
      params.delete('page')
    }

    setSearchParams(params)
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <SectionHeading
        eyebrow="Archive"
        title="Browse every published story"
        description="Search by keyword, filter by category, and move through paginated results without losing the editorial rhythm of the layout."
      />

      <div className="mt-10 grid gap-4 rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-editorial md:grid-cols-[1fr_220px]">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            updateParams({ search: searchValue, page: '' })
          }}
          className="flex items-center gap-3 rounded-full border border-ink/10 bg-cream px-4 py-3"
        >
          <Search size={18} className="text-ink/45" />
          <input
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search posts by title, excerpt, or content"
            className="w-full bg-transparent text-sm text-ink outline-none"
          />
        </form>
        <select
          value={category || 'all'}
          onChange={(event) => updateParams({ category: event.target.value, page: '' })}
          className="rounded-full border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none"
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {posts.length ? (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="lg:col-span-3">
            <EmptyState title="No posts matched" description="Try clearing the search or switching to another category." />
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-center gap-3">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => updateParams({ page: String(page - 1) })}
          className="rounded-full border border-ink/10 px-4 py-2 text-sm font-semibold text-ink disabled:opacity-40"
        >
          Previous
        </button>
        <div className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream">
          Page {meta.page || 1} of {meta.pages || 1}
        </div>
        <button
          type="button"
          disabled={page >= (meta.pages || 1)}
          onClick={() => updateParams({ page: String(page + 1) })}
          className="rounded-full border border-ink/10 px-4 py-2 text-sm font-semibold text-ink disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  )
}
