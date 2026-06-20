'use client'

import { useState } from 'react'
import { Book, Digest } from '@/app/page'

interface Props {
  digest: Digest
  book: Book
  onReset: () => void
}

export default function DigestResult({ digest, book, onReset }: Props) {
  const [activeTab, setActiveTab] = useState<'overview' | 'chapters' | 'quotes' | 'recommendation'>('overview')

  const tabs = [
    { id: 'overview' as const, label: '概述', icon: '卷' },
    { id: 'chapters' as const, label: '章节', icon: '目' },
    { id: 'quotes' as const, label: '精华', icon: '句' },
    { id: 'recommendation' as const, label: '推荐', icon: '学' },
  ]

  return (
    <div>
      {/* 书籍标题区 */}
      <div className="text-center mb-8">
        <div className="inline-block px-4 py-1 border border-[var(--brush)] border-opacity-30 mb-3">
          <span className="text-xs tracking-widest text-[var(--brush)] opacity-70">解读完成</span>
        </div>
        <h2 className="font-display text-2xl text-[var(--text-primary)] tracking-wide">
          《{book.title}》
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{book.author}</p>
      </div>

      <div className="brush-line mb-6" />

      {/* Tab 切换 */}
      <div className="flex gap-0 mb-8 border border-[var(--border)] rounded overflow-hidden">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={[
              'flex-1 py-2.5 text-sm transition-colors flex items-center justify-center gap-1.5',
              activeTab === tab.id
                ? 'bg-[var(--brush)] text-[var(--paper)] font-display'
                : 'text-[var(--text-secondary)] hover:bg-[var(--paper-mid)]',
            ].join(' ')}
          >
            <span className="font-display text-xs opacity-60">{tab.icon}</span>
            <span className="tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 概述 */}
      {activeTab === 'overview' && (
        <div className="fade-up">
          <p className="text-[15px] leading-[2] text-[var(--text-primary)] whitespace-pre-wrap">
            {digest.overview}
          </p>
          <p className="mt-4 text-right text-xs text-[var(--text-muted)]">
            共 {digest.overview?.length ?? 0} 字
          </p>
        </div>
      )}

      {/* 章节 */}
      {activeTab === 'chapters' && (
        <div className="fade-up space-y-5">
          {digest.chapters?.length > 0 ? (
            digest.chapters.map((chapter, i) => (
              <div key={i} className="flex gap-4">
                <div className="shrink-0 pt-0.5">
                  <span className="font-display text-lg text-[var(--paper-dark)] leading-none">
                    {i + 1}
                  </span>
                </div>
                <div className="flex-1 border-l border-[var(--border)] pl-4">
                  <p className="font-display text-sm text-[var(--text-primary)] mb-1">
                    {chapter.title}
                  </p>
                  <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    {chapter.summary}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-[var(--text-muted)] text-sm text-center py-8">暂无章节信息</p>
          )}
        </div>
      )}

      {/* 精华语句 */}
      {activeTab === 'quotes' && (
        <div className="fade-up space-y-5">
          {digest.quotes?.length > 0 ? (
            digest.quotes.map((quote, i) => (
              <div key={i} className="quote-block px-5 py-4 rounded-r">
                <p className="font-display text-[15px] text-[var(--text-primary)] leading-[1.9] italic">
                  「{quote.text}」
                </p>
                {quote.context && (
                  <p className="mt-2 text-xs text-[var(--text-muted)] tracking-wide">
                    ── {quote.context}
                  </p>
                )}
              </div>
            ))
          ) : (
            <p className="text-[var(--text-muted)] text-sm text-center py-8">暂无精华语句</p>
          )}
        </div>
      )}

      {/* 推荐理由 */}
      {activeTab === 'recommendation' && (
        <div className="fade-up">
          {digest.recommendation ? (
            <>
              <div className="mb-6 px-4 py-3 border-l-4 border-[var(--gold)] bg-[var(--paper-mid)] rounded-r">
                <p className="text-sm text-[var(--text-secondary)] leading-[2] whitespace-pre-wrap">
                  {digest.recommendation}
                </p>
              </div>
              <div className="flex items-center gap-2 text-[var(--gold)] opacity-60">
                <span className="font-display text-xl">荐</span>
                <span className="text-xs tracking-widest">值得一读</span>
              </div>
            </>
          ) : (
            <p className="text-[var(--text-muted)] text-sm text-center py-8">暂无推荐理由</p>
          )}
        </div>
      )}

      {/* 底部操作 */}
      <div className="mt-12 brush-line" />
      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={onReset}
          className="text-sm text-[var(--text-muted)] hover:text-[var(--brush)] transition-colors tracking-wide"
        >
          ← 解读另一本书
        </button>
        <button
          onClick={() => {
            const content = [
              `《${book.title}》— ${book.author}`,
              '',
              '【概述】',
              digest.overview,
              '',
              '【章节】',
              ...(digest.chapters?.map((c, i) => `${i + 1}. ${c.title}\n${c.summary}`) ?? []),
              '',
              '【精华语句】',
              ...(digest.quotes?.map(q => `「${q.text}」\n── ${q.context}`) ?? []),
              '',
              '【推荐理由】',
              digest.recommendation ?? '',
            ].join('\n')
            navigator.clipboard?.writeText(content)
          }}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors border border-[var(--border)] px-3 py-1.5 rounded hover:border-[var(--gold)]"
        >
          复制全文
        </button>
      </div>
    </div>
  )
}
