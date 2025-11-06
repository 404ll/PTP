import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAccount, useContractRead, useContractWrite, useConnect } from 'wagmi';
import { formatEther } from 'viem';

interface Proposal {
  id: string;
  title: string;
  description: string;
  proposer: string;
  status: 'active' | 'passed' | 'rejected' | 'pending';
  votesFor: bigint;
  votesAgainst: bigint;
  endTime: number;
  executed: boolean;
}

const Governance: React.FC = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [activeTab, setActiveTab] = useState('proposals');
  const [loading, setLoading] = useState(true);

  // 读取提案数量
  const { data: proposalCount } = useContractRead({
    address: process.env.REACT_APP_GUIDECOIN_ADDRESS as `0x${string}`,
    abi: [
      {
        name: 'getProposalCount',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
      }
    ],
    functionName: 'getProposalCount'
  });

  // 投票权重
  const { data: votingPower } = useContractRead({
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

  useEffect(() => {
    // 模拟提案数据
    const mockProposals: Proposal[] = [
      {
        id: '1',
        title: '增加新的生物制药专利资产',
        description: '提议将 Moderna mRNA 疫苗专利组合纳入 GuideCoin 资产池，预计增加平台总价值 5000 万美元。',
        proposer: '0x1234...5678',
        status: 'active',
        votesFor: BigInt('1500000000000000000000'), // 1500 GUIDE
        votesAgainst: BigInt('300000000000000000000'), // 300 GUIDE
        endTime: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7天后
        executed: false
      },
      {
        id: '2',
        title: '调整收益分配比例',
        description: '建议将专利许可收入的分配比例从 70% 调整为 75% 分配给代币持有者。',
        proposer: '0xabcd...efgh',
        status: 'active',
        votesFor: BigInt('2100000000000000000000'), // 2100 GUIDE
        votesAgainst: BigInt('800000000000000000000'), // 800 GUIDE
        endTime: Date.now() + 3 * 24 * 60 * 60 * 1000, // 3天后
        executed: false
      },
      {
        id: '3',
        title: '升级智能合约安全性',
        description: '提议升级主合约以增强安全性和 gas 效率，预计节省 20% 的交易成本。',
        proposer: '0x9876...5432',
        status: 'passed',
        votesFor: BigInt('3200000000000000000000'), // 3200 GUIDE
        votesAgainst: BigInt('150000000000000000000'), // 150 GUIDE
        endTime: Date.now() - 2 * 24 * 60 * 60 * 1000, // 2天前结束
        executed: true
      }
    ];

    setProposals(mockProposals);
    setLoading(false);
  }, [proposalCount]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'passed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return '投票中';
      case 'passed': return '已通过';
      case 'rejected': return '已拒绝';
      case 'pending': return '待执行';
      default: return '未知';
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            治理中心
          </h1>
          <p className="text-gray-600 mb-8">
            连接钱包以参与平台治理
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
                治理中心
              </h1>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">我的投票权重</p>
              <p className="font-semibold">
                {votingPower ? formatEther(votingPower) : '0'} GUIDE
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
              onClick={() => setActiveTab('proposals')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'proposals'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              📋 提案列表
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'create'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              ➕ 创建提案
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              📊 投票历史
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {activeTab === 'proposals' && (
            <div className="space-y-6">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  活跃提案
                </h2>
                <p className="text-gray-600 mb-6">
                  参与平台治理，为 GuideCoin 的未来发展投票
                </p>
              </div>

              {loading ? (
                <div className="flex justify-center">
                  <div className="loading-spinner"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {proposals.map((proposal) => (
                    <div key={proposal.id} className={`governance-proposal ${proposal.status === 'active' ? 'active' : ''}`}>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-medium text-gray-900">
                          {proposal.title}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(proposal.status)}`}>
                          {getStatusText(proposal.status)}
                        </span>
                      </div>

                      <p className="text-gray-600 mb-4">
                        {proposal.description}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">提案者</p>
                          <p className="font-medium">{proposal.proposer}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">支持票数</p>
                          <p className="font-medium text-green-600">
                            {formatEther(proposal.votesFor)} GUIDE
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">反对票数</p>
                          <p className="font-medium text-red-600">
                            {formatEther(proposal.votesAgainst)} GUIDE
                          </p>
                        </div>
                      </div>

                      {proposal.status === 'active' && (
                        <div className="flex space-x-3">
                          <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                            支持
                          </button>
                          <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
                            反对
                          </button>
                          <span className="text-sm text-gray-500 flex items-center">
                            截止时间: {new Date(proposal.endTime).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'create' && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                创建新提案
              </h2>
              <p className="text-gray-600 mb-6">
                需要至少持有 1000 GUIDE 代币才能创建提案
              </p>
              <div className="text-center py-12">
                <p className="text-gray-500">提案创建功能开发中...</p>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                我的投票历史
              </h2>
              <div className="text-center py-12">
                <p className="text-gray-500">投票历史功能开发中...</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Governance;
