import {
  Bot,
  ExternalLink,
  LoaderCircle,
  MessageCircleMore,
  RefreshCcw,
  SendHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { getAssistantConfig, streamAssistantChat } from '@/api/assistant'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const starterPrompts = [
  '3 FastAPI post ideas',
  'How do comments work?',
  'Quick SEO tips',
]

function buildWelcomeMessage(name) {
  return {
    id: 'assistant-welcome',
    role: 'assistant',
    content: `Hi, I'm ${name} :) I can help with TeachBlog posts, blog ideas, SEO, categories, tags, comments, reviews, and how this project works. I stay focused on blog-related questions here.`,
  }
}

function sanitizeWhatsAppNumber(value) {
  return (value || '923470983567').replace(/\D/g, '')
}

function WhatsAppIcon(props) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19.11 17.39c-.29-.15-1.71-.84-1.98-.93-.26-.1-.46-.15-.65.15-.19.29-.75.93-.92 1.12-.17.2-.34.22-.63.08-.29-.15-1.22-.45-2.32-1.43-.86-.77-1.44-1.73-1.61-2.02-.17-.29-.02-.44.13-.58.13-.13.29-.34.44-.51.15-.17.19-.29.29-.49.1-.2.05-.37-.02-.51-.08-.15-.65-1.57-.89-2.14-.23-.56-.47-.48-.65-.49h-.56c-.2 0-.51.08-.78.37-.27.29-1.02 1-1.02 2.45s1.04 2.85 1.19 3.04c.15.2 2.04 3.11 5.03 4.36.71.31 1.27.49 1.7.62.71.23 1.35.2 1.85.12.56-.08 1.71-.7 1.95-1.38.24-.68.24-1.26.17-1.38-.07-.12-.27-.2-.56-.34Z" />
      <path d="M16.02 3.2c-6.96 0-12.61 5.64-12.61 12.6 0 2.22.58 4.39 1.68 6.3L3.2 28.8l6.86-1.8a12.6 12.6 0 0 0 5.96 1.52h.01c6.95 0 12.6-5.64 12.6-12.6 0-3.37-1.31-6.53-3.69-8.91A12.5 12.5 0 0 0 16.02 3.2Zm0 23.19h-.01a10.5 10.5 0 0 1-5.35-1.47l-.38-.22-4.07 1.07 1.09-3.96-.25-.4a10.48 10.48 0 0 1-1.61-5.58c0-5.81 4.73-10.54 10.56-10.54 2.81 0 5.45 1.09 7.43 3.08a10.45 10.45 0 0 1 3.08 7.45c0 5.82-4.73 10.55-10.49 10.55Z" />
    </svg>
  )
}

function TypingDots({ tone = 'dark' }) {
  const dotClass = tone === 'light' ? 'bg-cream/80' : 'bg-ink/45'

  return (
    <span className="inline-flex items-center gap-1 align-middle">
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass} animate-bounce [animation-delay:-0.2s]`} />
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass} animate-bounce [animation-delay:-0.1s]`} />
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass} animate-bounce`} />
    </span>
  )
}

export function SiteAssistDock() {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [config, setConfig] = useState({
    enabled: false,
    assistant_name: 'Snail Bot',
    whatsapp_number: '923470983567',
  })
  const [messages, setMessages] = useState([buildWelcomeMessage('Snail Bot')])
  const panelRef = useRef(null)
  const textareaRef = useRef(null)
  const ownerRef = useRef('guest')
  const user = useAuthStore((state) => state.user)
  const showToast = useUiStore((state) => state.showToast)

  const assistantName = config.assistant_name || 'Snail Bot'
  const userKey = user ? `user:${user.id}` : 'guest'

  function resetConversation({ keepOpen = true } = {}) {
    setMessages([buildWelcomeMessage(assistantName)])
    setDraft('')
    setIsStreaming(false)
    setIsOpen(keepOpen)
  }

  useEffect(() => {
    getAssistantConfig()
      .then((nextConfig) => {
        setConfig(nextConfig)
        setMessages([buildWelcomeMessage(nextConfig.assistant_name || 'Snail Bot')])
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (ownerRef.current === userKey) {
      return
    }

    ownerRef.current = userKey
    resetConversation({ keepOpen: false })
  }, [userKey, assistantName])

  useEffect(() => {
    if (!panelRef.current) {
      return
    }

    panelRef.current.scrollTop = panelRef.current.scrollHeight
  }, [messages, isOpen])

  useEffect(() => {
    if (!isOpen || !textareaRef.current) {
      return
    }

    textareaRef.current.focus()
  }, [isOpen])

  async function handleSend(nextValue) {
    const content = (nextValue ?? draft).trim()
    if (!content || isStreaming) {
      return
    }

    if (!config.enabled) {
      showToast({
        title: 'Snail Bot is not ready yet.',
        description: 'The backend AI key is missing, so live chat is currently unavailable.',
        tone: 'error',
      })
      return
    }

    const history = messages
      .filter((message) => message.role === 'assistant' || message.role === 'user')
      .map(({ role, content: messageContent }) => ({ role, content: messageContent }))
      .slice(-8)

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
    }
    const assistantMessageId = `assistant-${Date.now()}`

    setDraft('')
    setIsOpen(true)
    setIsStreaming(true)
    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantMessageId, role: 'assistant', content: '', streaming: true },
    ])

    try {
      await streamAssistantChat([...history, { role: 'user', content }], {
        onDelta: (delta) => {
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantMessageId
                ? { ...message, content: `${message.content}${delta}` }
                : message,
            ),
          )
        },
        onDone: (finalContent) => {
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantMessageId
                ? {
                    ...message,
                    content:
                      finalContent ||
                      message.content ||
                      'I can help with TeachBlog topics. Try another blog-related question.',
                    streaming: false,
                  }
                : message,
            ),
          )
        },
      })
    } catch (error) {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId
            ? {
                ...message,
                content:
                  error.message ||
                  'Snail Bot ran into a problem while answering. Please try again.',
                streaming: false,
              }
            : message,
        ),
      )
      showToast({
        title: 'Snail Bot could not answer.',
        description: error.message || 'Please try again in a moment.',
        tone: 'error',
      })
    } finally {
      setIsStreaming(false)
    }
  }

  function handleComposerKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  const assistantStatusLabel = isStreaming
    ? 'Typing now'
    : config.enabled
      ? 'Live blog assistant'
      : 'Offline'
  const whatsappLink = `https://wa.me/${sanitizeWhatsAppNumber(config.whatsapp_number)}?text=${encodeURIComponent(
    'Hello TeachBlog, I would like to discuss the blog project.',
  )}`

  return (
    <div className="pointer-events-none fixed bottom-4 right-3 z-50 flex max-w-[calc(100vw-0.75rem)] flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen ? (
        <div className="pointer-events-auto flex w-[min(23rem,calc(100vw-0.75rem))] max-h-[min(31rem,calc(100vh-10.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white/95 shadow-[0_24px_72px_rgba(15,23,42,0.2)] backdrop-blur-xl sm:w-[24rem] sm:max-h-[min(33rem,calc(100vh-11rem))]">
          <div className="border-b border-white/10 bg-gradient-to-br from-ink via-ink to-moss px-4 py-3 text-cream">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/12 shadow-inner">
                  <Bot size={18} />
                </div>
                <div>
                  <p className="font-display text-lg leading-none">{assistantName}</p>
                  <p className="mt-1 text-[11px] text-cream/72">TeachBlog assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetConversation({ keepOpen: true })}
                  disabled={isStreaming}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[11px] font-semibold text-cream transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RefreshCcw size={12} />
                  <span className="hidden sm:inline">New chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full bg-white/10 p-2 text-cream transition hover:bg-white/20"
                  aria-label="Close assistant"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] text-cream/85">
                <span
                  className={`h-2 w-2 rounded-full ${
                    config.enabled ? 'bg-lime-300 animate-pulse' : 'bg-amber-300'
                  }`}
                />
                {assistantStatusLabel}
                {isStreaming ? <TypingDots tone="light" /> : null}
              </div>
              <p className="text-[10px] text-cream/65">
                Short, blog-focused replies
              </p>
            </div>
          </div>

          <div
            ref={panelRef}
            className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(180deg,#fffdf8_0%,#fffaf0_100%)] px-4 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-[1.25rem] px-3.5 py-3 text-sm leading-6 shadow-sm ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-ink text-cream'
                      : 'rounded-bl-md border border-ink/10 bg-white text-ink'
                  }`}
                >
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] opacity-60">
                    {message.role === 'user' ? 'You' : assistantName}
                  </p>
                  {message.content ? (
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                      {message.streaming ? (
                        <span className="ml-2 inline-flex align-middle">
                          <TypingDots />
                        </span>
                      ) : null}
                    </p>
                  ) : (
                    <div className="inline-flex items-center gap-2 text-ink/60">
                      <span>Typing</span>
                      <TypingDots />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {messages.length <= 1 ? (
              <div className="rounded-[1.25rem] border border-dashed border-ink/10 bg-white/90 px-4 py-4">
                <div className="flex items-center gap-2 text-moss">
                  <Sparkles size={14} />
                  <p className="text-xs font-semibold uppercase tracking-[0.22em]">
                    Try one of these
                  </p>
                </div>
                <div className="mt-3 grid gap-2">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="rounded-xl border border-ink/10 bg-cream px-3 py-2.5 text-left text-sm font-semibold text-ink transition hover:border-ink/20 hover:bg-white"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="border-t border-ink/10 bg-white/95 px-4 py-3">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                handleSend()
              }}
              className="flex items-center gap-3"
            >
              <div className="flex-1 rounded-[1.2rem] border border-ink/10 bg-cream px-4 py-3 shadow-sm">
                <input
                  ref={textareaRef}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  maxLength={1000}
                  placeholder="Ask about posts, SEO, comments, or features..."
                  className="h-6 w-full bg-transparent text-sm leading-6 text-ink outline-none placeholder:text-ink/45"
                />
              </div>
              <button
                type="submit"
                disabled={!draft.trim() || isStreaming}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-cream shadow-sm transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Send message"
              >
                {isStreaming ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <SendHorizontal size={18} />
                )}
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-ink/55">
              <p>{assistantName} only answers blog and TeachBlog questions.</p>
              <p>Press Enter</p>
            </div>
          </div>
        </div>
      ) : null}

      <a
        href={whatsappLink}
        target="_blank"
        rel="noreferrer"
        className="pointer-events-auto inline-flex items-center gap-3 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(37,211,102,0.35)] transition hover:translate-y-[-1px] hover:bg-[#1ebe5b]"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Chat on WhatsApp
        <ExternalLink size={14} />
      </a>

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="pointer-events-auto inline-flex items-center gap-3 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-cream shadow-[0_18px_40px_rgba(15,23,42,0.24)] transition hover:translate-y-[-1px] hover:bg-moss"
      >
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
          <Sparkles size={16} />
        </div>
        <div className="text-left">
          <p className="leading-none">{assistantName}</p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-cream/65">
            Ask the blog AI
          </p>
        </div>
        <MessageCircleMore size={16} />
      </button>
    </div>
  )
}
