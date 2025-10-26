import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Provider } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GuideCoin - 专利资产代币化平台',
  description: '基于区块链的生物医药专利资产代币化平台，实现专利价值的数字化和流动性',
  keywords: ['区块链', '专利', '代币化', 'RWA', '生物医药', 'GuideCoin'],
  authors: [{ name: 'GuideCoin Team' }],
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#3b82f6',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={inter.className}>
        <Provider>
          {children}
        </Provider>
      </body>
    </html>
  )
}
