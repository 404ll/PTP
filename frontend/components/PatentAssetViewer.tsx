'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract } from 'wagmi'
import { formatEther } from 'viem'
import { motion } from 'framer-motion'
import { 
  FileText, 
  DollarSign, 
  Users, 
  Calendar, 
  CheckCircle, 
  XCircle,
  ExternalLink,
  TrendingUp
} from 'lucide-react'

interface PatentAsset {
  patentNumber: string
  title: string
  inventors: string[]
  valuationUSD: bigint
  weight: bigint
  active: boolean
  addedTimestamp: bigint
  ipfsMetadata: string
}

const PatentAssetViewer = () => {
  const { address } = useAccount()
  const [selectedPatent, setSelectedPatent] = useState<string>('')
  const [patentList, setPatentList] = useState<string[]>([])

  // 获取专利数量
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

  // 获取专利列表
  const { data: patentNumbers } = useReadContract({
    address: process.env.NEXT_PUBLIC_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getPatentNumbers',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'string[]' }]
      }
    ],
    functionName: 'getPatentNumbers'
  })

  // 获取选中专利的详细信息
  const { data: patentDetails } = useReadContract({
    address: process.env.NEXT_PUBLIC_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'patents',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ name: '', type: 'string' }],
        outputs: [
          {
            name: '',
            type: 'tuple',
            components: [
              { name: 'patentNumber', type: 'string' },
              { name: 'title', type: 'string' },
              { name: 'inventors', type: 'string[]' },
              { name: 'valuationUSD', type: 'uint256' },
              { name: 'weight', type: 'uint256' },
              { name: 'active', type: 'bool' },
              { name: 'addedTimestamp', type: 'uint256' },
              { name: 'ipfsMetadata', type: 'string' }
            ]
          }
        ]
      }
    ],
    functionName: 'patents',
    args: [selectedPatent],
    query: { enabled: !!selectedPatent }
  })

  // 获取资产支撑比率
  const { data: backingRatio } = useReadContract({
    address: process.env.NEXT_PUBLIC_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getBackingRatio',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'getBackingRatio'
  })

  useEffect(() => {
    if (patentNumbers && patentNumbers.length > 0) {
      setPatentList([...patentNumbers])
      if (!selectedPatent) {
        setSelectedPatent(patentNumbers[0])
      }
    }
  }, [patentNumbers, selectedPatent])

  return (
    <div className="space-y-8">
      {/* 资产支撑比率 */}
      <motion.div 
        className="modern-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-3">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              资产支撑比率
            </h3>
          </div>
          <div className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            {backingRatio ? formatEther(backingRatio) : '0'} USD
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            每 GUIDE 代币的资产支撑价值
          </p>
        </div>
      </motion.div>

      {/* 专利资产列表 */}
      <motion.div 
        className="modern-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              专利资产池
            </h3>
          </div>
          <div className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-lg font-semibold">
            {patentCount ? patentCount.toString() : '0'} 项专利
          </div>
        </div>

        {patentList.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 专利选择列表 */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                专利列表
              </h4>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {patentList.map((patentNumber, index) => (
                  <motion.button
                    key={patentNumber}
                    onClick={() => setSelectedPatent(patentNumber)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                      selectedPatent === patentNumber
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md'
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {patentNumber}
                      </div>
                      {selectedPatent === patentNumber && (
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* 专利详情 */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                专利详情
              </h4>
              {patentDetails && (
                <motion.div 
                  className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 space-y-6"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">专利号</label>
                        <p className="text-sm text-gray-900 dark:text-white font-mono">
                          {patentDetails.patentNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">标题</label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {patentDetails.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Users className="w-5 h-5 text-gray-500" />
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">发明人</label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {patentDetails.inventors.join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <DollarSign className="w-5 h-5 text-gray-500" />
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">估值 (USD)</label>
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">
                          ${Number(formatEther(patentDetails.valuationUSD)).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <TrendingUp className="w-5 h-5 text-gray-500" />
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">权重</label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {(Number(patentDetails.weight) / 100).toFixed(2)}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {patentDetails.active ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">状态</label>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          patentDetails.active
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {patentDetails.active ? '激活' : '未激活'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-gray-500" />
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">添加时间</label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {new Date(Number(patentDetails.addedTimestamp) * 1000).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {patentDetails.ipfsMetadata && (
                      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                          IPFS 元数据
                        </label>
                        <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                          <p className="text-xs text-gray-600 dark:text-gray-400 font-mono break-all">
                            {patentDetails.ipfsMetadata}
                          </p>
                          <button className="mt-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs flex items-center">
                            <ExternalLink className="w-3 h-3 mr-1" />
                            查看详情
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        ) : (
          <motion.div 
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-lg">暂无专利资产</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

export default PatentAssetViewer
