'use client'

import { useState } from 'react'
import { useAccount, useBalance, useReadContract } from 'wagmi'
import { ConnectKitButton } from 'connectkit'
import { formatEther } from 'viem'
import { motion } from 'framer-motion'
import { 
  Wallet, 
  TrendingUp, 
  Shield, 
  FileText, 
  DollarSign,
  Activity,
  Users,
  BarChart3
} from 'lucide-react'

import PatentAssetViewer from '@/components/PatentAssetViewer'
import MetadataViewer from '@/components/MetadataViewer'
import RevenueStats from '@/components/RevenueStats'
import CompliancePanel from '@/components/CompliancePanel'

const Dashboard = () => {
  const { address, isConnected } = useAccount()
  const [activeTab, setActiveTab] = useState('overview')

  // GuideCoin 合约读取
  const { data: guideBalance } = useReadContract({
    address: process.env.NEXT_PUBLIC_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'balanceOf',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ name: 'account', type: 'address' }],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    query: { enabled: !!address }
  })

  const { data: totalPatentValuation } = useReadContract({
    address: process.env.NEXT_PUBLIC_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'totalPatentValuation',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'totalPatentValuation'
  })

  const { data: patentCount } = useReadContract({
    address: process.env.NEXT_PUBLIC_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getPatentCount',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'getPatentCount'
  })

  const tabs = [
    { id: 'overview', name: '概览', icon: BarChart3 },
    { id: 'patents', name: '专利资产', icon: FileText },
    { id: 'revenue', name: '收益分配', icon: DollarSign },
    { id: 'metadata', name: '元数据', icon: Activity },
    { id: 'compliance', name: '合规管理', icon: Shield }
  ]

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
        <motion.div 
          className="text-center max-w-md w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="mb-8"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-20 h-20 mx-auto bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4">
              <Wallet className="w-10 h-10 text-white" />
            </div>
          </motion.div>
          
          <h1 className="text-4xl font-bold text-white mb-4">
            GuideCoin
          </h1>
          <p className="text-xl text-white/80 mb-8">
            专利资产代币化平台
          </p>
          <p className="text-white/60 mb-8">
            连接钱包以访问专利代币化平台
          </p>

          <div className="flex justify-center">
            <ConnectKitButton />
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                GuideCoin
              </h1>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">GUIDE 余额</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {guideBalance ? formatEther(guideBalance) : '0'} GUIDE
                </p>
              </div>
              <ConnectKitButton />
            </motion.div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <OverviewTab
              totalValuation={totalPatentValuation}
              patentCount={patentCount}
              guideBalance={guideBalance}
            />
          )}
          {activeTab === 'patents' && <PatentAssetViewer />}
          {activeTab === 'revenue' && <RevenueStats />}
          {activeTab === 'metadata' && <MetadataViewer />}
          {activeTab === 'compliance' && <CompliancePanel />}
        </motion.div>
      </main>
    </div>
  )
}

const OverviewTab = ({ totalValuation, patentCount, guideBalance }: {
  totalValuation?: bigint
  patentCount?: bigint
  guideBalance?: bigint
}) => {
  const stats = [
    {
      title: '我的 GUIDE 余额',
      value: guideBalance ? formatEther(guideBalance) : '0',
      icon: TrendingUp,
      color: 'from-blue-500 to-blue-600',
      change: '+12.5%'
    },
    {
      title: '专利资产数量',
      value: patentCount ? patentCount.toString() : '0',
      icon: FileText,
      color: 'from-green-500 to-green-600',
      change: '+2 新增'
    },
    {
      title: '总资产估值',
      value: `$${totalValuation ? (Number(formatEther(totalValuation))).toLocaleString() : '0'}`,
      icon: DollarSign,
      color: 'from-purple-500 to-purple-600',
      change: '+8.2%'
    },
    {
      title: 'HKMA 合规',
      value: '已认证',
      icon: Shield,
      color: 'from-emerald-500 to-emerald-600',
      change: '100%'
    }
  ]

  return (
    <div className="space-y-8">
      <motion.div 
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          GuideCoin 平台概览
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          多专利资产支撑的统一代币平台
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              className="modern-card p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                  {stat.change}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default Dashboard
