'use client'

import { Book } from '@/app/page'

interface Props {
  books: Book[]
  onSelect: (book: Book) => void
  onBack: () => void
  loading: boolean
}

export default function BookSelector({ books, onSelect, onBack, loading }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="font-display text-base text-[var(--text-primary)]">找到 {books.length} 个结果</p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">请选择你想要解读的书籍版本</p>
        </div>
        <button
          onClick={onBack}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--brush)] transition-colors"
        >
          ← 重新搜索
        </button>
      </div>

      <div className="brush-line mb-5" />

      <div className="space-y-3">
        {books.map((book, idx) => (
          <button
            key={book.id || idx}
            onClick={() => onSelect(book)}
            disabled={loading}
            className="book-card w-full text-left px-5 py-4 rounded disabled:opacity-40 group"
          >
            <div className="flex items-start gap-4">
              {/* 序号 */}
              <span className="font-display text-xl text-[var(--paper-dark)] group-hover:text-[var(--brush)] transition-colors shrink-0 leading-tight mt-0.5">
                {idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-display text-[15px] text-[var(--text-primary)] group-hover:text-[var(--brush)] transition-colors">
                  《{book.title}》
                </p>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">{book.author}</p>
                {book.description && (
                  <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{book.description}</p>
                )}
              </div>
              <span className="text-[10px] text-[var(--text-muted)] border border-[var(--border)] px-2 py-0.5 rounded shrink-0">
                {book.language}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
