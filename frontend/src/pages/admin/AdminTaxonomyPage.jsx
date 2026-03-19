import { PencilLine, RotateCcw, Shapes, Tags } from 'lucide-react'
import { useEffect, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi'
import { EmptyState } from '@/components/EmptyState'
import { useUiStore } from '@/store/uiStore'

const fieldClasses = 'w-full rounded-[1rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

const emptyCategoryForm = { name: '', slug: '', description: '' }
const emptyTagForm = { name: '', slug: '' }

export function AdminTaxonomyPage() {
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const [tagForm, setTagForm] = useState(emptyTagForm)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [editingTagId, setEditingTagId] = useState(null)
  const [error, setError] = useState('')
  const showToast = useUiStore((state) => state.showToast)
  const confirmAction = useUiStore((state) => state.confirmAction)

  async function loadData() {
    const [categoryResponse, tagResponse] = await Promise.all([api.get('/categories'), api.get('/tags')])
    setCategories(categoryResponse.data)
    setTags(tagResponse.data)
  }

  useEffect(() => {
    loadData().catch(() => undefined)
  }, [])

  function resetCategoryForm() {
    setEditingCategoryId(null)
    setCategoryForm(emptyCategoryForm)
  }

  function resetTagForm() {
    setEditingTagId(null)
    setTagForm(emptyTagForm)
  }

  async function submitCategory(event) {
    event.preventDefault()
    try {
      setError('')
      if (editingCategoryId) {
        await api.put(`/categories/${editingCategoryId}`, categoryForm)
      } else {
        await api.post('/categories', categoryForm)
      }
      resetCategoryForm()
      await loadData()
      showToast({
        title: editingCategoryId ? 'Category updated.' : 'Category added.',
        description: editingCategoryId
          ? 'The category details were saved successfully.'
          : 'Your category is now available for organizing posts.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Category action failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function submitTag(event) {
    event.preventDefault()
    try {
      setError('')
      if (editingTagId) {
        await api.put(`/tags/${editingTagId}`, tagForm)
      } else {
        await api.post('/tags', tagForm)
      }
      resetTagForm()
      await loadData()
      showToast({
        title: editingTagId ? 'Tag updated.' : 'Tag added.',
        description: editingTagId
          ? 'The tag details were saved successfully.'
          : 'Your new tag is ready to be attached to blog posts.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Tag action failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  function startCategoryEdit(category) {
    setEditingCategoryId(category.id)
    setCategoryForm({
      name: category.name,
      slug: category.slug || '',
      description: category.description || '',
    })
  }

  function startTagEdit(tag) {
    setEditingTagId(tag.id)
    setTagForm({
      name: tag.name,
      slug: tag.slug || '',
    })
  }

  async function deleteCategory(categoryId) {
    const accepted = await confirmAction({
      title: 'Delete this category?',
      description:
        'Posts linked to this category will lose the category connection. Please confirm before deleting it.',
      confirmLabel: 'Delete category',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/categories/${categoryId}`)
      await loadData()
      showToast({
        title: 'Category deleted.',
        description: 'The category has been removed successfully.',
      })
    } catch (deleteError) {
      showToast({
        title: 'Category not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  async function deleteTag(tagId) {
    const accepted = await confirmAction({
      title: 'Delete this tag?',
      description:
        'This tag will be removed from the taxonomy and detached from related posts.',
      confirmLabel: 'Delete tag',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/tags/${tagId}`)
      await loadData()
      showToast({
        title: 'Tag deleted.',
        description: 'The tag has been removed successfully.',
      })
    } catch (deleteError) {
      showToast({
        title: 'Tag not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Taxonomy"
        title="Categories and tags"
        description="Keep your site structure organized with clearer forms, editable labels, and cleaner responsive lists for both categories and tags."
        actions={
          <>
            <AdminBadge>{categories.length} categories</AdminBadge>
            <AdminBadge tone="muted">{tags.length} tags</AdminBadge>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminPanel
          title="Categories"
          description="Use categories for higher-level grouping and optional descriptions that help editors stay consistent."
          meta={
            editingCategoryId ? (
              <button
                type="button"
                onClick={resetCategoryForm}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            ) : null
          }
        >
          <form onSubmit={submitCategory} className="grid gap-4">
            <input
              value={categoryForm.name}
              onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })}
              placeholder="Category name"
              className={fieldClasses}
            />
            <input
              value={categoryForm.slug}
              onChange={(event) => setCategoryForm({ ...categoryForm, slug: event.target.value })}
              placeholder="Slug (optional)"
              className={fieldClasses}
            />
            <textarea
              value={categoryForm.description}
              onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })}
              placeholder="Description"
              rows="4"
              className={fieldClasses}
            />
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition hover:bg-moss">
                {editingCategoryId ? 'Update category' : 'Add category'}
              </button>
              {editingCategoryId ? (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
                >
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>

          <div className="mt-6 space-y-3">
            {categories.length ? (
              categories.map((item) => (
                <div key={item.id} className="rounded-[1.4rem] border border-ink/10 bg-cream/55 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{item.name}</p>
                        <AdminBadge tone="muted">{item.slug}</AdminBadge>
                      </div>
                      <p className="mt-2 text-sm leading-7 text-ink/65">
                        {item.description || 'No description has been added for this category yet.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => startCategoryEdit(item)}
                        className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-white"
                      >
                        <PencilLine size={13} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(item.id)}
                        className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No categories yet" description="Create a category to organize major themes across your blog." />
            )}
          </div>
        </AdminPanel>

        <AdminPanel
          title="Tags"
          description="Tags are lighter labels for cross-cutting topics and searchability. Keep them short and focused."
          meta={<AdminBadge>{tags.length} active tags</AdminBadge>}
        >
          <form onSubmit={submitTag} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <input
              value={tagForm.name}
              onChange={(event) => setTagForm({ ...tagForm, name: event.target.value })}
              placeholder="Tag name"
              className={fieldClasses}
            />
            <input
              value={tagForm.slug}
              onChange={(event) => setTagForm({ ...tagForm, slug: event.target.value })}
              placeholder="Slug (optional)"
              className={fieldClasses}
            />
            <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition hover:bg-moss">
              {editingTagId ? 'Update tag' : 'Add tag'}
            </button>
          </form>

          {editingTagId ? (
            <button
              type="button"
              onClick={resetTagForm}
              className="mt-3 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
            >
              Cancel tag edit
            </button>
          ) : null}

          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

          <div className="mt-6 grid gap-3">
            {tags.length ? (
              tags.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 rounded-[1.3rem] border border-ink/10 bg-cream/55 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{item.name}</span>
                      <AdminBadge tone="muted">{item.slug}</AdminBadge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startTagEdit(item)}
                      className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-white"
                    >
                      <PencilLine size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTag(item.id)}
                      className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No tags yet" description="Create a few tags to improve browsing and cross-link related articles." />
            )}
          </div>

          <div className="mt-6 rounded-[1.4rem] border border-ink/10 bg-cream/45 p-4 text-sm leading-7 text-ink/62">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <Tags size={16} />
              Taxonomy tip
            </div>
            <p className="mt-2">
              Use categories for broad content buckets and tags for narrower topics. This keeps the blog easier to navigate and the admin side easier to maintain.
            </p>
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
