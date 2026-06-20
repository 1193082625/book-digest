import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '书脉 · Book Digest',
  description: '输入书名，浓缩一本书的精华',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  )
}
