'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Search, 
  Download, 
  Eye, 
  Copy, 
  Check,
  ExternalLink,
  Database,
  Hash,
  Calendar
} from 'lucide-react'

const MetadataViewer = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [copiedHash, setCopiedHash] = useState<string | null>(null)

  // 模拟元数据
  const metadataItems = [
    {
      id: '1',
      title: '专利US1234567890元数据',
      type: '专利文档',
      hash: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
      size: '2.4 MB',
      uploadDate: '2024-01-15',
      status: 'verified',
      description: '包含专利详细技术描述、权利要求和附图'
    },
    {
      id: '2',
      title: '技术评估报告',
      type: '评估文档',
      hash: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdH',
      size: '1.8 MB',
      uploadDate: '2024-01-10',
      status: 'verified',
      description: '第三方技术评估机构出具的专利价值评估报告'
    },
    {
      id: '3',
      title: '法律合规文件',
      type: '法律文档',
      hash: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdI',
      size: '3.2 MB',
      uploadDate: '2024-01-08',
      status: 'pending',
      description: 'HKMA合规认证相关法律文件'
    },
    {
      id: '4',
      title: '市场分析报告',
      type: '分析报告',
      hash: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdJ',
      size: '4.1 MB',
      uploadDate: '2024-01-05',
      status: 'verified',
      description: '专利技术市场前景和商业化潜力分析'
    }
  ]

  const filteredItems = metadataItems.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const copyToClipboard = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash)
      setCopiedHash(hash)
      setTimeout(() => setCopiedHash(null), 2000)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'verified':
        return '已验证'
      case 'pending':
        return '待验证'
      case 'error':
        return '验证失败'
      default:
        return '未知'
    }
  }

  return (
    <div className="space-y-8">
      {/* 搜索和筛选 */}
      <motion.div 
        className="modern-card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-3">
              <Database className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              元数据管理
            </h3>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            共 {metadataItems.length} 个文件
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索元数据..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="modern-input pl-10 w-full"
          />
        </div>
      </motion.div>

      {/* 元数据列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredItems.map((item, index) => (
          <motion.div
            key={item.id}
            className="modern-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {item.type}
                  </p>
                </div>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                {getStatusText(item.status)}
              </span>
            </div>

            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              {item.description}
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Hash className="w-4 h-4 mr-2" />
                  IPFS Hash
                </div>
                <div className="flex items-center space-x-2">
                  <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded font-mono">
                    {item.hash.slice(0, 12)}...{item.hash.slice(-8)}
                  </code>
                  <button
                    onClick={() => copyToClipboard(item.hash)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {copiedHash === item.hash ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <FileText className="w-4 h-4 mr-2" />
                  文件大小
                </div>
                <span className="text-gray-900 dark:text-white font-medium">
                  {item.size}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Calendar className="w-4 h-4 mr-2" />
                  上传时间
                </div>
                <span className="text-gray-900 dark:text-white font-medium">
                  {item.uploadDate}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium">
                <Eye className="w-4 h-4 mr-2" />
                预览
              </button>
              <button className="flex items-center text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 text-sm font-medium">
                <Download className="w-4 h-4 mr-2" />
                下载
              </button>
              <button className="flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 text-sm font-medium">
                <ExternalLink className="w-4 h-4 mr-2" />
                在IPFS中查看
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <motion.div 
          className="text-center py-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Database className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            {searchTerm ? '未找到匹配的元数据' : '暂无元数据'}
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default MetadataViewer
