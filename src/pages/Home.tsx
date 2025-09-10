import { useState } from 'react';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { injected } from 'wagmi/connectors';
import { WalletConnector } from '@/components/WalletConnector';
import { SendRedPacket } from '@/components/SendRedPacket';
import { ClaimRedPacket } from '@/components/ClaimRedPacket';
import { MyRedPackets } from '@/components/MyRedPackets';

// 创建查询客户端
const queryClient = new QueryClient();

// 配置wagmi - 使用Sepolia测试网
const config = createConfig({
  chains: [sepolia],
  connectors: [injected()],
  transports: {
    [sepolia.id]: http(),
  },
});

const HomePage = () => {
  const [activeTab, setActiveTab] = useState('send');

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
          {/* 浮动元素 */}
          <div className="absolute top-20 left-20 w-20 h-20 bg-pink-500/20 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-32 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-32 left-1/4 w-24 h-24 bg-blue-500/20 rounded-full blur-xl animate-pulse delay-2000"></div>

          <div className="relative z-10">
            {/* Header */}
            <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-20">
              <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center text-2xl">
                    🧧
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">
                      Web3红包应用
                    </h1>
                    <p className="text-white/60 text-sm">让分享变得更有趣</p>
                  </div>
                </div>
                <WalletConnector />
              </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-6 py-12">
              {/* Tab Navigation */}
              <div className="flex justify-center mb-12">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-2 border border-white/20">
                  {[
                    { id: 'send', label: '发红包', icon: '🎁' },
                    { id: 'claim', label: '抢红包', icon: '⚡' },
                    { id: 'myPackets', label: '我的红包', icon: '📊' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transform scale-105'
                          : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span className="mr-2">{tab.icon}</span>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="tab-content animate-fade-in">
                {activeTab === 'send' && <SendRedPacket />}
                {activeTab === 'claim' && <ClaimRedPacket />}
                {activeTab === 'myPackets' && <MyRedPackets />}
              </div>
            </main>

            {/* Footer */}
            <footer className="bg-white/5 border-t border-white/10 mt-20">
              <div className="max-w-6xl mx-auto px-6 py-8 text-center text-white/60">
                <p>🌟 基于区块链技术的红包应用 🌟</p>
                <p className="text-sm mt-2">安全 · 透明 · 去中心化</p>
              </div>
            </footer>
          </div>
        </div>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

export default HomePage;
