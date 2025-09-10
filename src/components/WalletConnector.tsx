import { useAccount, useConnect, useDisconnect } from 'wagmi'

export const WalletConnector = () => {
    const { address, isConnected } = useAccount()
    const { connect, connectors } = useConnect()
    const { disconnect } = useDisconnect()
    console.log(address, isConnected)

    // 格式化地址显示
    const formatAddress = (addr) => {
        return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : ''
    }

    if (isConnected) {
        return (
            <div className="flex items-center space-x-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl px-6 py-3 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                    <span className="text-white/90 font-mono text-sm bg-white/10 px-3 py-1 rounded-lg border border-white/20">
                        {formatAddress(address)}
                    </span>
                </div>
                <button
                    onClick={() => disconnect()}
                    className="relative bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-500/25 overflow-hidden group"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <span className="relative flex items-center">
                        <span className="mr-1 text-xs">🔌</span>
                        断开连接
                    </span>
                </button>
            </div>
        )
    }

    return (
        <div className="flex flex-wrap gap-3">
            {connectors.map((connector) => (
                <button
                    key={connector.uid}
                    onClick={() => connect({ connector })}
                    className="relative bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 hover:from-purple-700 hover:via-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-2xl font-semibold transition-all duration-500 transform hover:scale-105 shadow-lg hover:shadow-purple-500/30 overflow-hidden group border border-white/20"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                    <span className="relative flex items-center">
                        <span className="mr-2 text-lg">🔗</span>
                        <span className="tracking-wide">连接{connector.name}--</span>
                    </span>

                    {/* 装饰性光点 */}
                    <div className="absolute top-1 right-1 w-2 h-2 bg-white/30 rounded-full animate-ping"></div>
                    <div className="absolute bottom-1 left-1 w-1 h-1 bg-white/40 rounded-full animate-pulse"></div>
                </button>
            ))}
        </div>
    )
}
