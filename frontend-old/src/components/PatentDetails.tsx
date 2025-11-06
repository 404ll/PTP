import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useContractRead } from 'wagmi';
import { formatEther } from 'viem';

interface PatentData {
  id: string;
  title: string;
  description: string;
  inventor: string;
  assignee: string;
  filingDate: string;
  grantDate: string;
  expirationDate: string;
  status: 'active' | 'pending' | 'expired';
  valuation: bigint;
  ipfsHash: string;
  complianceStatus: boolean;
}

const PatentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [patentData, setPatentData] = useState<PatentData | null>(null);
  const [loading, setLoading] = useState(true);

  // 读取专利详细信息
  const { data: patentInfo } = useContractRead({
    address: process.env.REACT_APP_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getPatentInfo',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ name: 'patentId', type: 'uint256' }],
        outputs: [
          { name: 'title', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'inventor', type: 'string' },
          { name: 'assignee', type: 'string' },
          { name: 'valuation', type: 'uint256' },
          { name: 'ipfsHash', type: 'string' },
          { name: 'isActive', type: 'bool' }
        ]
      }
    ],
    functionName: 'getPatentInfo',
    args: [BigInt(id || '0')],
    enabled: !!id
  });

  useEffect(() => {
    if (patentInfo) {
      const [title, description, inventor, assignee, valuation, ipfsHash, isActive] = patentInfo as any[];
      
      setPatentData({
        id: id || '0',
        title,
        description,
        inventor,
        assignee,
        filingDate: '2023-01-15', // 模拟数据
        grantDate: '2023-06-20',
        expirationDate: '2043-06-20',
        status: isActive ? 'active' : 'expired',
        valuation,
        ipfsHash,
        complianceStatus: true
      });
      setLoading(false);
    }
  }, [patentInfo, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!patentData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">专利未找到</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-800">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-blue-600 hover:text-blue-800">
                ← 返回
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">
                专利详情
              </h1>
            </div>
            <span className={`patent-status-${patentData.status}`}>
              {patentData.status === 'active' ? '有效' : 
               patentData.status === 'pending' ? '待审' : '已过期'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 主要信息 */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {patentData.title}
                </h2>
                <p className="text-gray-600 mb-6">
                  {patentData.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">发明人</h3>
                    <p className="mt-1 text-sm text-gray-900">{patentData.inventor}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">受让人</h3>
                    <p className="mt-1 text-sm text-gray-900">{patentData.assignee}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">申请日期</h3>
                    <p className="mt-1 text-sm text-gray-900">{patentData.filingDate}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">授权日期</h3>
                    <p className="mt-1 text-sm text-gray-900">{patentData.grantDate}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">到期日期</h3>
                    <p className="mt-1 text-sm text-gray-900">{patentData.expirationDate}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">估值</h3>
                    <p className="mt-1 text-sm text-gray-900">
                      ${Number(formatEther(patentData.valuation)).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* IPFS 文档 */}
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  专利文档
                </h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <p className="text-sm text-gray-600 mb-2">
                    IPFS Hash: {patentData.ipfsHash}
                  </p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    查看文档
                  </button>
                </div>
              </div>
            </div>

            {/* 侧边栏 */}
            <div className="space-y-6">
              {/* 合规状态 */}
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  合规状态
                </h3>
                <div className={`compliance-indicator ${patentData.complianceStatus ? 'compliant' : 'non-compliant'}`}>
                  <span className="text-2xl">
                    {patentData.complianceStatus ? '✅' : '❌'}
                  </span>
                  <span className="font-medium">
                    {patentData.complianceStatus ? 'HKMA 合规' : '需要审核'}
                  </span>
                </div>
              </div>

              {/* 代币化信息 */}
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  代币化信息
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">专利 ID</p>
                    <p className="font-medium">#{patentData.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">代币类型</p>
                    <p className="font-medium">GUIDE Token</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">支撑价值</p>
                    <p className="font-medium">
                      ${Number(formatEther(patentData.valuation)).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PatentDetails;
