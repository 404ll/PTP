import React from 'react';
import { useAccount } from 'wagmi';

const RevenueStats: React.FC = () => {
  const { address } = useAccount();

  // 模拟数据
  const mockData = {
    claimableRevenue: '0.25',
    totalDistributedRevenue: '1250.50',
    currentRound: '12'
  };

  return (
    <div className="space-y-6">
      {/* 收益概览 */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          收益统计
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">💰</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">可领取收益</p>
                <p className="text-lg font-semibold text-gray-900">
                  {mockData.claimableRevenue} USDC
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📊</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">总分配收益</p>
                <p className="text-lg font-semibold text-gray-900">
                  {mockData.totalDistributedRevenue} USDC
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">🔄</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">当前轮次</p>
                <p className="text-lg font-semibold text-gray-900">
                  #{mockData.currentRound}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 领取收益按钮 */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          领取收益
        </h3>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">可领取金额</p>
              <p className="text-2xl font-bold text-green-600">
                {mockData.claimableRevenue} USDC
              </p>
            </div>
            <button 
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium"
              disabled={!address}
            >
              领取收益
            </button>
          </div>
        </div>
      </div>

      {/* 收益历史 */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          最近收益记录
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <div>
              <p className="font-medium">专利许可费</p>
              <p className="text-sm text-gray-500">2024-01-15</p>
            </div>
            <p className="font-semibold text-green-600">+0.15 USDC</p>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <div>
              <p className="font-medium">技术使用费</p>
              <p className="text-sm text-gray-500">2024-01-10</p>
            </div>
            <p className="font-semibold text-green-600">+0.08 USDC</p>
          </div>
          <div className="flex justify-between items-center py-2">
            <div>
              <p className="font-medium">季度分红</p>
              <p className="text-sm text-gray-500">2024-01-01</p>
            </div>
            <p className="font-semibold text-green-600">+0.02 USDC</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueStats;
