import { ChevronLeft, ChevronRight, RotateCcw, Search, Upload } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi'
import { EmptyState } from '@/components/EmptyState'
import { useUiStore } from '@/store/uiStore'
import { formatDate, resolveAssetUrl } from '@/utils/formatters'

const fieldClasses = 'w-full rounded-[1rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

const emptyForm = {
  title: '',
  excerpt: '',
  content: '',
  featured_image: '',
  category_id: '',
  tag_ids: [],
  is_published: true,
  is_featured: false,
  seo_title: '',
  seo_description: '',
}

export function AdminPostsPage() {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ page: 1, page_size: 20, total: 0, pages: 1 })
  const [filterText, setFilterText] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const showToast = useUiStore((state) => state.showToast)
  const confirmAction = useUiStore((state) => state.confirmAction)

  async function loadData(nextPage = page) {
    setIsLoading(true)
    try {
      const [postResponse, categoryResponse, tagResponse] = await Promise.all([
        api.get(`/admin/posts?page=${nextPage}&page_size=20`),
        api.get('/categories'),
        api.get('/tags'),
      ])
      setPosts(postResponse.data.items)
      setMeta(postResponse.data.meta)
      setCategories(categoryResponse.data)
      setTags(tagResponse.data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData(page).catch(() => undefined)
  }, [page])

  const filteredPosts = useMemo(() => {
    const term = filterText.trim().toLowerCase()
    if (!term) {
      return posts
    }

    return posts.filter((post) =>
      [post.title, post.excerpt, post.category?.name, post.author?.full_name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)),
    )
  }, [filterText, posts])

  async function submitPost(event) {
    event.preventDefault()
    try {
      setError('')
      const payload = {
        ...form,
        category_id: form.category_id ? Number(form.category_id) : null,
        tag_ids: form.tag_ids.map(Number),
      }

      if (editingId) {
        await api.put(`/posts/${editingId}`, payload)
      } else {
        await api.post('/posts', payload)
      }

      setForm(emptyForm)
      setEditingId(null)
      setPage(1)
      await loadData(1)
      showToast({
        title: editingId ? 'Post updated.' : 'Post saved.',
        description: editingId
          ? 'Your blog post changes are now live in the admin panel.'
          : 'The new blog post has been created successfully.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Post action failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function uploadImage(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const payload = new FormData()
    payload.append('file', file)
    payload.append('kind', 'posts')

    try {
      const { data } = await api.post('/uploads/image', payload)
      setForm((current) => ({ ...current, featured_image: data.url }))
      showToast({
        title: 'Image uploaded.',
        description: 'Your featured image is ready to use in this post.',
      })
    } catch (uploadError) {
      const message = getErrorMessage(uploadError)
      setError(message)
      showToast({
        title: 'Image upload failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  function toggleTag(tagId) {
    setForm((current) => ({
      ...current,
      tag_ids: current.tag_ids.includes(tagId)
        ? current.tag_ids.filter((value) => value !== tagId)
        : [...current.tag_ids, tagId],
    }))
  }

  function resetForm() {
    setEditingId(null)
    setError('')
    setForm(emptyForm)
  }

  function startEdit(post) {
    setEditingId(post.id)
    setForm({
      title: post.title,
      excerpt: post.excerpt || '',
      content: post.content,
      featured_image: post.featured_image || '',
      category_id: post.category?.id ? String(post.category.id) : '',
      tag_ids: post.tags.map((tag) => tag.id),
      is_published: post.is_published,
      is_featured: post.is_featured,
      seo_title: post.seo_title || '',
      seo_description: post.seo_description || '',
    })
  }

  async function deletePost(postId) {
    const accepted = await confirmAction({
      title: 'Delete this post?',
      description:
        'This will permanently remove the post and its dependent content. Please confirm before continuing.',
      confirmLabel: 'Delete post',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/posts/${postId}`)
      const nextPage = posts.length === 1 && page > 1 ? page - 1 : page
      if (nextPage !== page) {
        setPage(nextPage)
      }
      await loadData(nextPage)
      showToast({
        title: 'Post deleted.',
        description: 'The blog post has been removed successfully.',
      })
    } catch (deleteError) {
      showToast({
        title: 'Post not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Publishing"
        title="Posts"
        description="Create, update, and review blog content in a tighter publishing workspace with cleaner spacing, better filters, and stronger mobile behavior."
        actions={
          <>
            <AdminBadge>{meta.total} total posts</AdminBadge>
            <AdminBadge tone="muted">Page {meta.page} of {meta.pages}</AdminBadge>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <AdminPanel
          title={editingId ? 'Edit post' : 'Compose post'}
          description="Keep the draft, media, SEO details, and publishing flags in one responsive editor."
          meta={
            editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            ) : null
          }
        >
          <form onSubmit={submitPost} className="grid gap-4">
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Post title"
              className={fieldClasses}
            />

            <textarea
              value={form.excerpt}
              onChange={(event) => setForm({ ...form, excerpt: event.target.value })}
              rows="3"
              placeholder="Short excerpt"
              className={fieldClasses}
            />

            <textarea
              value={form.content}
              onChange={(event) => setForm({ ...form, content: event.target.value })}
              rows="10"
              placeholder="Full post content"
              className={fieldClasses}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <select
                value={form.category_id}
                onChange={(event) => setForm({ ...form, category_id: event.target.value })}
                className={fieldClasses}
              >
                <option value="">No category</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <input
                value={form.featured_image}
                onChange={(event) => setForm({ ...form, featured_image: event.target.value })}
                placeholder="Featured image URL"
                className={fieldClasses}
              />
            </div>

            <label className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-ink/10 px-4 py-3 text-sm font-semibold text-ink transition hover:border-ink/20 hover:bg-cream sm:w-fit">
              <Upload size={16} />
              Upload image
              <input type="file" accept="image/*" className="hidden" onChange={uploadImage} />
            </label>

            {resolveAssetUrl(form.featured_image) ? (
              <img
                src={resolveAssetUrl(form.featured_image)}
                alt="Preview"
                className="h-44 w-full rounded-[1.3rem] object-cover ring-1 ring-inset ring-ink/8"
              />
            ) : (
              <div className="flex h-32 items-center justify-center rounded-[1.3rem] border border-dashed border-ink/12 bg-cream/40 text-sm text-ink/50">
                Featured image preview appears here.
              </div>
            )}

            <div className="rounded-[1.3rem] border border-ink/10 bg-cream/55 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">Tags</p>
                  <p className="mt-1 text-sm text-ink/58">Choose the labels that best classify this article.</p>
                </div>
                <AdminBadge tone="muted">{form.tag_ids.length} selected</AdminBadge>
              </div>
              <div className="mt-4 flex max-h-44 flex-wrap gap-2 overflow-y-auto pr-1">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      form.tag_ids.includes(tag.id)
                        ? 'bg-ink text-cream'
                        : 'border border-ink/10 bg-white text-ink hover:border-ink/20'
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={form.seo_title}
                onChange={(event) => setForm({ ...form, seo_title: event.target.value })}
                placeholder="SEO title"
                className={fieldClasses}
              />
              <input
                value={form.seo_description}
                onChange={(event) => setForm({ ...form, seo_description: event.target.value })}
                placeholder="SEO description"
                className={fieldClasses}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-[1.2rem] border border-ink/10 bg-cream/60 px-4 py-4 text-sm text-ink/78">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(event) => setForm({ ...form, is_published: event.target.checked })}
                />
                <span>
                  <span className="block font-semibold text-ink">Published</span>
                  <span className="block text-xs text-ink/55">Visible on the public site.</span>
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-[1.2rem] border border-ink/10 bg-cream/60 px-4 py-4 text-sm text-ink/78">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(event) => setForm({ ...form, is_featured: event.target.checked })}
                />
                <span>
                  <span className="block font-semibold text-ink">Featured</span>
                  <span className="block text-xs text-ink/55">Highlight this post on landing surfaces.</span>
                </span>
              </label>
            </div>

            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition hover:bg-moss"
              >
                {editingId ? 'Update post' : 'Publish post'}
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
                >
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>
        </AdminPanel>

        <AdminPanel
          title="Post library"
          description="Review the current admin page, filter what is visible, and jump straight into edits without losing pagination context."
          meta={
            <>
              <AdminBadge>{filteredPosts.length} on screen</AdminBadge>
              <AdminBadge tone="muted">{isLoading ? 'Refreshing' : 'Synced'}</AdminBadge>
            </>
          }
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={filterText}
                onChange={(event) => setFilterText(event.target.value)}
                placeholder="Filter current page of posts"
                className="w-full rounded-[1rem] border border-ink/10 bg-cream py-3 pl-11 pr-4 text-sm text-ink outline-none"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isLoading}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-3 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(meta.pages, current + 1))}
                disabled={page >= meta.pages || isLoading}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-3 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-[1.2rem] border border-ink/10 bg-cream/45 px-4 py-3 text-sm text-ink/62">
            Showing page {meta.page} of {meta.pages} with {meta.total} posts in the library.
          </div>

          <div className="mt-6 space-y-4">
            {filteredPosts.length ? (
              filteredPosts.map((post) => (
                <div key={post.id} className="rounded-[1.5rem] border border-ink/10 bg-cream/55 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{post.title}</p>
                        <AdminBadge tone={post.is_published ? 'success' : 'warning'}>
                          {post.is_published ? 'Published' : 'Draft'}
                        </AdminBadge>
                        {post.is_featured ? <AdminBadge>Featured</AdminBadge> : null}
                      </div>
                      <p className="mt-2 text-sm text-ink/58">
                        {post.category?.name || 'Uncategorized'} / {post.author?.full_name || 'Unknown author'} / {formatDate(post.published_at || post.created_at)}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-ink/72">
                        {post.excerpt || 'No excerpt added for this post yet.'}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {post.tags?.slice(0, 5).map((tag) => (
                          <span key={tag.id} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink/65 ring-1 ring-inset ring-ink/8">
                            {tag.name}
                          </span>
                        ))}
                        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink/65 ring-1 ring-inset ring-ink/8">
                          {post.reviews?.length || 0} reviews
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => startEdit(post)}
                        className="rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePost(post.id)}
                        className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No posts on this view" description="Try another page or clear the filter to bring posts back into the list." />
            )}
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
