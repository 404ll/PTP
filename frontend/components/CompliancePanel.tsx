'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  FileCheck, 
  Clock,
  ExternalLink,
  Download,
  Eye,
  RefreshCw
} from 'lucide-react'

const CompliancePanel = () => {
  const [selectedCategory, setSelectedCategory] = useState('all')

  // 合规检查项目
  const complianceItems = [
    {
      id: '1',
      title: 'HKMA 虚拟资产服务提供商牌照',
      category: 'regulatory',
      status: 'compliant',
      lastChecked: '2024-01-15',
      expiryDate: '2025-01-15',
      description: '香港金融管理局颁发的虚拟资产服务提供商牌照，确保平台合规运营',
      documents: ['VASP_License.pdf', 'Compliance_Certificate.pdf']
    },
    {
      id: '2',
      title: '反洗钱 (AML) 合规检查',
      category: 'aml',
      status: 'compliant',
      lastChecked: '2024-01-10',
      expiryDate: '2024-04-10',
      description: '定期进行反洗钱合规检查，确保符合香港相关法规要求',
      documents: ['AML_Report.pdf', 'Risk_Assessment.pdf']
    },
    {
      id: '3',
      title: '知识产权合规审查',
      category: 'ip',
      status: 'pending',
      lastChecked: '2024-01-08',
      expiryDate: '2024-02-08',
      description: '专利资产的知识产权合规性审查，确保无侵权风险',
      documents: ['IP_Audit_Report.pdf']
    },
    {
      id: '4',
      title: '数据保护合规 (GDPR)',
      category: 'privacy',
      status: 'compliant',
      lastChecked: '2024-01-12',
      expiryDate: '2024-07-12',
      description: '符合欧盟通用数据保护条例，保护用户隐私数据',
      documents: ['GDPR_Compliance.pdf', 'Privacy_Policy.pdf']
    },
    {
      id: '5',
      title: '财务审计报告',
      category: 'financial',
      status: 'warning',
      lastChecked: '2023-12-15',
      expiryDate: '2024-01-15',
      description: '年度财务审计报告，需要更新',
      documents: ['Audit_Report_2023.pdf']
    },
    {
      id: '6',
      title: '网络安全认证',
      category: 'security',
      status: 'compliant',
      lastChecked: '2024-01-05',
      expiryDate: '2024-07-05',
      description: 'ISO 27001 信息安全管理体系认证',
      documents: ['ISO27001_Certificate.pdf', 'Security_Assessment.pdf']
    }
  ]

  const categories = [
    { id: 'all', name: '全部', count: complianceItems.length },
    { id: 'regulatory', name: '监管合规', count: complianceItems.filter(item => item.category === 'regulatory').length },
    { id: 'aml', name: '反洗钱', count: complianceItems.filter(item => item.category === 'aml').length },
    { id: 'ip', name: '知识产权', count: complianceItems.filter(item => item.category === 'ip').length },
    { id: 'privacy', name: '隐私保护', count: complianceItems.filter(item => item.category === 'privacy').length },
    { id: 'financial', name: '财务审计', count: complianceItems.filter(item => item.category === 'financial').length },
    { id: 'security', name: '网络安全', count: complianceItems.filter(item => item.category === 'security').length }
  ]

  const filteredItems = selectedCategory === 'all' 
    ? complianceItems 
    : complianceItems.filter(item => item.category === selectedCategory)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />
      case 'non-compliant':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'warning':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'non-compliant':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'compliant':
        return '合规'
      case 'pending':
        return '待审核'
      case 'warning':
        return '需要关注'
      case 'non-compliant':
        return '不合规'
      default:
        return '未知'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'regulatory':
        return <Shield className="w-4 h-4" />
      case 'aml':
        return <FileCheck className="w-4 h-4" />
      case 'ip':
        return <FileCheck className="w-4 h-4" />
      case 'privacy':
        return <Shield className="w-4 h-4" />
      case 'financial':
        return <FileCheck className="w-4 h-4" />
      case 'security':
        return <Shield className="w-4 h-4" />
      default:
        return <FileCheck className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-8">
      {/* 合规概览 */}
      <motion.div 
        className="modern-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              合规管理
            </h3>
          </div>
          <button className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
            <RefreshCw className="w-4 h-4 mr-2" />
            刷新状态
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
              {complianceItems.filter(item => item.status === 'compliant').length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">合规项目</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
              {complianceItems.filter(item => item.status === 'pending').length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">待审核</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">
              {complianceItems.filter(item => item.status === 'warning').length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">需要关注</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">
              {complianceItems.filter(item => item.status === 'non-compliant').length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">不合规</p>
          </div>
        </div>
      </motion.div>

      {/* 分类筛选 */}
      <motion.div 
        className="modern-card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                selectedCategory === category.id
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {getCategoryIcon(category.id)}
              <span>{category.name}</span>
              <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full text-xs">
                {category.count}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* 合规项目列表 */}
      <div className="space-y-6">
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
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  {getCategoryIcon(item.category)}
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {item.title}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {getStatusIcon(item.status)}
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                  {getStatusText(item.status)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">最后检查</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {item.lastChecked}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">到期时间</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {item.expiryDate}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">相关文档</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {item.documents.length} 个文件
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex space-x-2">
                {item.documents.map((doc, docIndex) => (
                  <button
                    key={docIndex}
                    className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm"
                  >
                    <FileCheck className="w-4 h-4 mr-1" />
                    {doc}
                  </button>
                ))}
              </div>
              <div className="flex space-x-2">
                <button className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-sm">
                  <Eye className="w-4 h-4 mr-1" />
                  查看详情
                </button>
                <button className="flex items-center text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 text-sm">
                  <Download className="w-4 h-4 mr-1" />
                  下载文档
                </button>
                <button className="flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 text-sm">
                  <ExternalLink className="w-4 h-4 mr-1" />
                  外部链接
                </button>
              </div>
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
            <Shield className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            该分类下暂无合规项目
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default CompliancePanel
