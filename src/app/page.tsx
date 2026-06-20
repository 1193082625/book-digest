'use client'

import { useState } from 'react'
import SearchForm from '@/components/SearchForm'
import BookSelector from '@/components/BookSelector'
import DigestResult from '@/components/DigestResult'

export type Book = {
  id: string
  title: string
  author: string
  description: string
  language: string
}

export type Digest = {
  overview: string
  chapters: { title: string; summary: string }[]
  quotes: { text: string; context: string }[]
  recommendation?: string
}

type Step = 'search' | 'select' | 'result'

export default function Home() {
  const [step, setStep] = useState<Step>('search')
  const [books, setBooks] = useState<Book[]>([])
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [digest, setDigest] = useState<Digest | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [error, setError] = useState('')

  const handleSearch = async (bookName: string, authorName: string) => {
    setLoading(true)
    setError('')
    setLoadingMsg('正在检索书目…')
    try {
      const res = await fetch('/api/search-books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookName, authorName }),
      })
      if (!res.ok) throw new Error('搜索请求失败')
      const data = await res.json()
      const found: Book[] = data.books ?? []

      if (found.length === 0) {
        setError('未找到相关书籍，请检查书名是否正确')
      } else if (found.length === 1) {
        await handleSelectBook(found[0])
      } else {
        setBooks(found)
        setStep('select')
      }
    } catch (e: any) {
      setError(e.message || '搜索失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectBook = async (book: Book) => {
    setSelectedBook(book)
    setLoading(true)
    setError('')
    setLoadingMsg(`正在解读《${book.title}》…`)
    try {
      const res = await fetch('/api/book-digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ book }),
      })
      if (!res.ok) throw new Error('生成失败')
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setDigest(data)
      setStep('result')
    } catch (e: any) {
      setError(e.message || '内容生成失败，请重试')
      if (step === 'select') {
        // 保留选择页，允许重试
      }
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setStep('search')
    setBooks([])
    setSelectedBook(null)
    setDigest(null)
    setError('')
    setLoadingMsg('')
  }

  return (
    <div className="relative min-h-screen z-10">
      {/* 顶部装饰 */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--brush)] to-transparent opacity-60" />

      <div className="max-w-2xl mx-auto px-6 pb-24">
        {/* Logo 区 */}
        <header className="pt-14 pb-10 text-center">
          {/* 红色印章风格 logo */}
          <div className="inline-block mb-6 stamp-anim">
            <div className="w-16 h-16 border-2 border-[var(--brush)] flex items-center justify-center rotate-3 opacity-90">
              <span className="font-display text-2xl text-[var(--brush)] font-semibold leading-none">脉</span>
            </div>
          </div>
          <h1 className="font-display text-4xl font-semibold tracking-[0.2em] text-[var(--text-primary)]">
            书脉
          </h1>
          <p className="mt-2 text-xs tracking-[0.3em] text-[var(--text-muted)] uppercase">
            Book Digest · 浓缩书籍精华
          </p>
        </header>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6 px-4 py-3 border border-[var(--brush)] border-opacity-40 bg-red-50 text-[var(--brush)] text-sm rounded fade-up">
            {error}
          </div>
        )}

        {/* 加载状态 */}
        {loading && (
          <div className="mb-6 flex items-center gap-3 text-[var(--text-secondary)] text-sm fade-up">
            <span className="inline-block w-4 h-4 border-2 border-[var(--brush)] border-t-transparent rounded-full animate-spin" />
            {loadingMsg}
          </div>
        )}

        {/* 步骤内容 */}
        {!loading && step === 'search' && (
          <div className="fade-up">
            <SearchForm onSearch={handleSearch} loading={loading} />
          </div>
        )}

        {!loading && step === 'select' && (
          <div className="fade-up">
            <BookSelector
              books={books}
              onSelect={handleSelectBook}
              onBack={handleReset}
              loading={loading}
            />
          </div>
        )}

        {!loading && step === 'result' && digest && selectedBook && (
          <div className="fade-up">
            <DigestResult
              digest={digest}
              book={selectedBook}
              onReset={handleReset}
            />
          </div>
        )}
      </div>
    </div>
  )
}
