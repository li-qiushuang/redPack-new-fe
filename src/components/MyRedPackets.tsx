// components/MyRedPackets.jsx
import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { useRedPacket } from '@/hooks/useRedPacket'

export const MyRedPackets = () => {
    const { isConnected } = useAccount()
    const { getMyCreatedPackets } = useRedPacket()
    const [packets, setPackets] = useState([])
    const [isLoading, setIsLoading] = useState(false)

    const loadMyPackets = async () => {
        setIsLoading(true)
        try {
            const myPackets = await getMyCreatedPackets()
            setPackets(myPackets)
        } catch (error) {
            console.error('加载红包失败:', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (isConnected) {
            loadMyPackets()
        }
    }, [isConnected])

    if (!isConnected) {
        return <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-6 backdrop-blur-sm max-w-lg mx-auto">
            <div className="flex items-center justify-center text-yellow-300">
                <span className="mr-3 text-2xl">⚠️</span>
                <span className="text-lg font-medium">请先连接钱包以查看红包</span>
            </div>
        </div>
    }

    return (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl max-w-4xl mx-auto">
            <>
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                    <span className="mr-3 text-3xl">📊</span>
                    我发送的红包
                </h2>
                <button onClick={loadMyPackets} className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-6 py-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg mb-6 flex items-center">
                    <span className="mr-2">🔄</span>
                    刷新列表
                </button>
            </>

            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="flex flex-col items-center space-y-4">
                        <div className="w-8 h-8 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-white/80 text-lg">加载中...</span>
                    </div>
                </div>
            ) : packets.length === 0 ? (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎁</div>
                    <div className="text-white/80 text-lg">您还没有发送过红包</div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {packets.map((packet) => (
                        <div key={packet.packetId} className="bg-gradient-to-br from-red-500/20 to-pink-500/20 border border-red-500/30 rounded-xl p-6 backdrop-blur-sm hover:from-red-500/30 hover:to-pink-500/30 transition-all duration-300 transform hover:scale-[1.02] shadow-lg">
                            <h4 className="text-white font-bold text-lg mb-4 flex items-center justify-between">
                                <span className="flex items-center">
                                    <span className="mr-2 text-xl">🧧</span>
                                    红包ID: {`${packet.packetId.slice(0, 6)}...${packet.packetId.slice(-4)}`}
                                </span>
                                <button
                                    className='bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 border border-white/30 hover:border-white/50'
                                    onClick={() => {
                                        navigator.clipboard.writeText(packet.packetId)
                                        // alert('已复制到剪贴板')
                                    }}
                                >
                                    📋 复制
                                </button>
                            </h4>

                            <div className="space-y-3">
                                <p className="text-white/90 flex items-center justify-between">
                                    <span className="flex items-center">
                                        <span className="mr-2">💰</span>
                                        总金额:
                                    </span>
                                    <span className="font-bold text-yellow-400">{packet.totalAmount} ETH</span>
                                </p>

                                <p className="text-white/90 flex items-center justify-between">
                                    <span className="flex items-center">
                                        <span className="mr-2">🎯</span>
                                        数量:
                                    </span>
                                    <span className="font-medium">
                                        <span className="text-green-400">{packet.claimedCount}</span>
                                        <span className="text-white/60">/{packet.totalCount}</span>
                                        <span className="text-white/80 ml-1">已领取</span>
                                    </span>
                                </p>

                                <p className="text-white/90 flex items-center justify-between">
                                    <span className="flex items-center">
                                        <span className="mr-2">💳</span>
                                        剩余金额:
                                    </span>
                                    <span className="font-bold text-blue-400">{packet.remainingAmount} ETH</span>
                                </p>

                                <p className="text-white/90 flex items-center justify-between">
                                    <span className="flex items-center">
                                        <span className="mr-2">📈</span>
                                        状态:
                                    </span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${packet.isActive
                                        ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
                                        }`}>
                                        {packet.isActive ? '🟢 进行中' : '🔴 已结束'}
                                    </span>
                                </p>
                            </div>

                            {/* 进度条 */}
                            <div className="mt-4">
                                <div className="flex justify-between text-sm text-white/70 mb-2">
                                    <span>领取进度</span>
                                    <span>{Math.round((packet.claimedCount / packet.totalCount) * 100)}%</span>
                                </div>
                                <div className="w-full bg-white/20 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-green-400 to-blue-400 h-2 rounded-full transition-all duration-500"
                                        style={{ width: `${(packet.claimedCount / packet.totalCount) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                            {/* <p>完整红包ID: {packet.packetId}</p>  */}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}