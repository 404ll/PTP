import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAccount, useContractRead, useConnect } from 'wagmi';
import { formatEther } from 'viem';

interface RevenueData {
  totalRevenue: bigint;
  myShare: bigint;
  pendingRewards: bigint;
  lastDistribution: string;
  nextDistribution: string;
  apy: number;
}

interface RevenueHistory {
  date: string;
  amount: bigint;
  source: string;
  type: 'licensing' | 'royalty' | 'dividend';
}

const Revenue: React.FC = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [revenueHistory, setRevenueHistory] = useState<RevenueHistory[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // 读取用户余额
  const { data: userBalance } = useContractRead({
    address: process.env.REACT_APP_GUIDECOIN_ADDRESS as `0x${string}`,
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
    enabled: !!address
  });

  // 读取待领取奖励
  const { data: pendingRewards } = useContractRead({
    address: process.env.REACT_APP_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getPendingRewards',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ name: 'account', type: 'address' }],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'getPendingRewards',
    args: [address as `0x${string}`],
    enabled: !!address
  });

  // 读取总收益
  const { data: totalRevenue } = useContractRead({
    address: process.env.REACT_APP_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getTotalRevenue',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'getTotalRevenue'
  });

  useEffect(() => {
    if (userBalance && pendingRewards && totalRevenue) {
      setRevenueData({
        totalRevenue,
        myShare: userBalance,
        pendingRewards,
        lastDistribution: '2024-01-15',
        nextDistribution: '2024-02-15',
        apy: 12.5
      });

      // 模拟收益历史数据
      const mockHistory: RevenueHistory[] = [
        {
          date: '2024-01-15',
          amount: BigInt('250000000000000000'), // 0.25 ETH
          source: 'Pfizer 疫苗专利许可',
          type: 'licensing'
        },
        {
          date: '2024-01-10',
          amount: BigInt('180000000000000000'), // 0.18 ETH
          source: 'Moderna mRNA 技术使用费',
          type: 'royalty'
        },
        {
          date: '2024-01-05',
          amount: BigInt('320000000000000000'), // 0.32 ETH
          source: 'Johnson & Johnson 专利授权',
          type: 'licensing'
        },
        {
          date: '2023-12-28',
          amount: BigInt('150000000000000000'), // 0.15 ETH
          source: '季度分红',
          type: 'dividend'
        },
        {
          date: '2023-12-20',
          amount: BigInt('280000000000000000'), // 0.28 ETH
          source: 'AstraZeneca 专利许可',
          type: 'licensing'
        }
      ];

      setRevenueHistory(mockHistory);
      setLoading(false);
    }
  }, [userBalance, pendingRewards, totalRevenue]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'licensing': return 'bg-blue-100 text-blue-800';
      case 'royalty': return 'bg-green-100 text-green-800';
      case 'dividend': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'licensing': return '许可费';
      case 'royalty': return '使用费';
      case 'dividend': return '分红';
      default: return '其他';
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            收益中心
          </h1>
          <p className="text-gray-600 mb-8">
            连接钱包以查看收益分配
          </p>
          <div className="space-y-3">
            {connectors.map((connector) => (
              <button
                key={connector.id}
                onClick={() => connect({ connector })}
                disabled={!connector.ready}
                className={`block w-full px-6 py-3 rounded-lg font-medium transition-colors ${!connector.ready
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
              >
                连接 {connector.name}
                {!connector.ready && ' (未安装)'}
              </button>
            ))}
          </div>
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
                收益中心
              </h1>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">我的 GUIDE 余额</p>
              <p className="font-semibold">
                {userBalance ? formatEther(userBalance) : '0'} GUIDE
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              📊 收益概览
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              📈 收益历史
            </button>
            <button
              onClick={() => setActiveTab('claim')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'claim'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              💰 领取奖励
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {activeTab === 'overview' && revenueData && (
            <div className="space-y-6">
              {/* 收益统计卡片 */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <span className="text-2xl">💰</span>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            待领取奖励
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {formatEther(revenueData.pendingRewards)} ETH
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <span className="text-2xl">📈</span>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            年化收益率
                          </dt>
                          <dd className="text-lg font-medium text-green-600">
                            {revenueData.apy}%
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <span className="text-2xl">🏦</span>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            平台总收益
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {formatEther(revenueData.totalRevenue)} ETH
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <span className="text-2xl">📅</span>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            下次分配
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {revenueData.nextDistribution}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 收益分配说明 */}
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  收益分配机制
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">收益来源</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• 专利许可费收入</li>
                      <li>• 技术使用费</li>
                      <li>• 专利授权费用</li>
                      <li>• 法律诉讼赔偿</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">分配规则</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• 75% 分配给代币持有者</li>
                      <li>• 15% 用于平台运营</li>
                      <li>• 10% 用于新专利收购</li>
                      <li>• 每月15日自动分配</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  收益历史记录
                </h3>

                {loading ? (
                  <div className="flex justify-center">
                    <div className="loading-spinner"></div>
                  </div>
                ) : (
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            日期
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            金额
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            来源
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            类型
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {revenueHistory.map((record, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {record.date}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                              {formatEther(record.amount)} ETH
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {record.source}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(record.type)}`}>
                                {getTypeText(record.type)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'claim' && revenueData && (
            <div className="space-y-6">
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  领取奖励
                </h3>

                <div className="text-center py-8">
                  <div className="mb-6">
                    <p className="text-3xl font-bold text-green-600 mb-2">
                      {formatEther(revenueData.pendingRewards)} ETH
                    </p>
                    <p className="text-gray-600">待领取奖励</p>
                  </div>

                  <button
                    className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 font-medium"
                    disabled={revenueData.pendingRewards === BigInt(0)}
                  >
                    {revenueData.pendingRewards === BigInt(0) ? '暂无可领取奖励' : '领取奖励'}
                  </button>

                  <p className="text-sm text-gray-500 mt-4">
                    奖励将直接发送到您的钱包地址
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Revenue;
