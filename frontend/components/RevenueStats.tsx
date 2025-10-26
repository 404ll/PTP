'use client'

import { useAccount } from 'wagmi'
import { motion } from 'framer-motion'
import { 
  DollarSign, 
  TrendingUp, 
  RefreshCw, 
  Download,
  Calendar,
  ArrowUpRight,
  BarChart3
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const RevenueStats = () => {
  const { address } = useAccount()

  // 模拟数据
  const mockData = {
    claimableRevenue: '0.25',
    totalDistributedRevenue: '1250.50',
    currentRound: '12'
  }

  // 收益历史数据
  const revenueHistory = [
    { month: '1月', amount: 120.5, type: '专利许可费' },
    { month: '2月', amount: 135.2, type: '技术使用费' },
    { month: '3月', amount: 98.7, type: '季度分红' },
    { month: '4月', amount: 156.3, type: '专利许可费' },
    { month: '5月', amount: 142.8, type: '技术使用费' },
    { month: '6月', amount: 178.9, type: '专利许可费' },
  ]

  // 收益类型分布
  const revenueDistribution = [
    { name: '专利许可费', value: 65, color: '#3b82f6' },
    { name: '技术使用费', value: 25, color: '#10b981' },
    { name: '季度分红', value: 10, color: '#f59e0b' },
  ]

  const stats = [
    {
      title: '可领取收益',
      value: `${mockData.claimableRevenue} USDC`,
      icon: DollarSign,
      color: 'from-green-500 to-emerald-600',
      change: '+5.2%',
      trend: 'up'
    },
    {
      title: '总分配收益',
      value: `${mockData.totalDistributedRevenue} USDC`,
      icon: TrendingUp,
      color: 'from-blue-500 to-blue-600',
      change: '+12.8%',
      trend: 'up'
    },
    {
      title: '当前轮次',
      value: `#${mockData.currentRound}`,
      icon: RefreshCw,
      color: 'from-purple-500 to-purple-600',
      change: '活跃',
      trend: 'stable'
    }
  ]

  const recentTransactions = [
    {
      id: 1,
      type: '专利许可费',
      amount: '+0.15 USDC',
      date: '2024-01-15',
      status: 'completed'
    },
    {
      id: 2,
      type: '技术使用费',
      amount: '+0.08 USDC',
      date: '2024-01-10',
      status: 'completed'
    },
    {
      id: 3,
      type: '季度分红',
      amount: '+0.02 USDC',
      date: '2024-01-01',
      status: 'completed'
    }
  ]

  return (
    <div className="space-y-8">
      {/* 收益概览 */}
      <motion.div 
        className="modern-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              收益统计
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${
                      stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 
                      stat.trend === 'down' ? 'text-red-600 dark:text-red-400' : 
                      'text-gray-600 dark:text-gray-400'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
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
      </motion.div>

      {/* 收益图表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          className="modern-card p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="flex items-center mb-6">
            <BarChart3 className="w-5 h-5 text-blue-500 mr-2" />
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
              月度收益趋势
            </h4>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueHistory}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div 
          className="modern-card p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex items-center mb-6">
            <TrendingUp className="w-5 h-5 text-purple-500 mr-2" />
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
              收益类型分布
            </h4>
          </div>
          <div className="space-y-4">
            {revenueDistribution.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div 
                    className="w-4 h-4 rounded-full mr-3"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {item.name}
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 领取收益 */}
      <motion.div 
        className="modern-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
              <Download className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              领取收益
            </h3>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">可领取金额</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {mockData.claimableRevenue} USDC
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                最后更新: 2024-01-15 14:30
              </p>
            </div>
            <motion.button 
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-200 flex items-center space-x-2 shadow-lg"
              disabled={!address}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download className="w-5 h-5" />
              <span>领取收益</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* 最近收益记录 */}
      <motion.div 
        className="modern-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-blue-500 mr-2" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              最近收益记录
            </h3>
          </div>
          <button className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm flex items-center">
            查看全部
            <ArrowUpRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        <div className="space-y-4">
          {recentTransactions.map((transaction, index) => (
            <motion.div
              key={transaction.id}
              className="flex justify-between items-center py-4 px-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {transaction.type}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {transaction.date}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-green-600 dark:text-green-400">
                  {transaction.amount}
                </p>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  已完成
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default RevenueStats
