'use client'

import { useState } from 'react'

interface Props {
  onSearch: (bookName: string, authorName: string) => void
  loading: boolean
}

export default function SearchForm({ onSearch, loading }: Props) {
  const [bookName, setBookName] = useState('')
  const [authorName, setAuthorName] = useState('')

  const handleSubmit = () => {
    if (!bookName.trim() || loading) return
    onSearch(bookName.trim(), authorName.trim())
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div>
      <p className="text-center text-sm text-[var(--text-muted)] mb-10 leading-relaxed">
        输入书名，让千问为你浓缩一本书的精华
      </p>

      <div className="space-y-5">
        {/* 书名 */}
        <div>
          <label className="block text-xs tracking-[0.2em] text-[var(--text-secondary)] mb-2 font-display">
            书　名 <span className="text-[var(--brush)]">*</span>
          </label>
          <input
            type="text"
            value={bookName}
            onChange={e => setBookName(e.target.value)}
            onKeyDown={handleKey}
            placeholder="例：百年孤独、三体、红楼梦"
            className="ink-input w-full px-4 py-3 rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] text-[15px]"
          />
        </div>

        {/* 作者（可选） */}
        <div>
          <label className="block text-xs tracking-[0.2em] text-[var(--text-secondary)] mb-2 font-display">
            作　者 <span className="text-[var(--text-muted)] text-[10px] tracking-normal ml-1">可选，有助于精准匹配</span>
          </label>
          <input
            type="text"
            value={authorName}
            onChange={e => setAuthorName(e.target.value)}
            onKeyDown={handleKey}
            placeholder="例：加西亚·马尔克斯、刘慈欣"
            className="ink-input w-full px-4 py-3 rounded text-[var(--text-primary)] placeholder-[var(--text-muted)] text-[15px]"
          />
        </div>

        {/* 提交按钮 */}
        <button
          onClick={handleSubmit}
          disabled={!bookName.trim() || loading}
          className="btn-primary w-full py-3.5 rounded text-sm tracking-[0.25em]"
        >
          检　索
        </button>
      </div>

      {/* 示例推荐 */}
      <div className="mt-10 brush-line" />
      <div className="mt-6">
        <p className="text-xs text-[var(--text-muted)] tracking-widest mb-3">试试这些</p>
        <div className="flex flex-wrap gap-2">
          {['活着', '小王子', '人类简史', '挪威的森林', '局外人'].map(name => (
            <button
              key={name}
              onClick={() => { setBookName(name); setAuthorName('') }}
              className="px-3 py-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded hover:border-[var(--brush)] hover:text-[var(--brush)] transition-colors font-display"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
