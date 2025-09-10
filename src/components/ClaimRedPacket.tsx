import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useRedPacket } from '@/hooks/useRedPacket'

export const ClaimRedPacket = () => {
    const { isConnected } = useAccount()
    const { claimRedPacket, checkRedPacketStatus } = useRedPacket()
    const [packetId, setPacketId] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [status, setStatus] = useState('')
    const [packetInfo, setPacketInfo] = useState(null)

    const handleCheckStatus = async () => {
        if (!packetId) {
            setStatus('请输入红包ID')
            return
        }

        // setIsLoading(true)
        // setStatus('查询中...')

        try {
            const info = await checkRedPacketStatus(packetId)
            setPacketInfo(info)
            console.log('1111111111111111--', info)
            if (info.claimed) {
                setStatus('您已经领取过这个红包了')
            } else if (info.remaining === 0) {
                setStatus('这个红包已经被抢完了')
            } else {
                setStatus(`红包状态: 剩余 ${info.totalCount - info.claimedCount}/${info.totalCount} 个，总金额 ${info.totalAmount} ETH`)
            }
        } catch (error) {
            setStatus(`查询失败: ${error.message}`)
        } finally {
            setIsLoading(false)
        }
    }

    const handleClaim = async () => {
        if (!isConnected) {
            setStatus('请先连接钱包')
            return
        }

        if (!packetId) {
            setStatus('请输入红包ID')
            return
        }

        // setIsLoading(true)
        // setStatus('领取中...')

        try {
            const result = await claimRedPacket(packetId)

            if (result.success) {
                setStatus(`领取成功! 获得 ${result.amount} ETH`)
                // 刷新红包状态
                handleCheckStatus()
            } else {
                setStatus(`领取失败: ${result.error}`)
            }
        } catch (error) {
            setStatus(`领取失败: ${error.message}`)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] max-w-2xl mx-auto before:absolute before:inset-0 before:rounded-3xl before:p-[1px] before:bg-gradient-to-br before:from-white/20 before:to-transparent before:-z-10">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center text-2xl shadow-lg animate-pulse">
                ⚡
            </div>

            <h2 className="text-2xl font-bold text-white mb-8 text-center mt-4 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                抢红包
            </h2>

            {!isConnected ? (
                <div className="relative bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-yellow-500/20 border border-yellow-500/40 rounded-2xl p-6 mb-6 backdrop-blur-sm overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 animate-pulse"></div>
                    <div className="relative flex items-center text-yellow-200">
                        <div className="w-10 h-10 bg-yellow-500/30 rounded-full flex items-center justify-center mr-3 animate-bounce">
                            <span className="text-xl">⚠️</span>
                        </div>
                        <span className="font-medium">请先连接钱包以领取红包</span>
                    </div>
                </div>
            ) : (
                <>
                    <div className="space-y-3 mb-6">
                        <label className="block text-white/90 font-semibold text-sm uppercase tracking-widest flex items-center">
                            <span className="w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full mr-2"></span>
                            红包ID
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={packetId}
                                onChange={(e) => setPacketId(e.target.value)}
                                placeholder="输入红包ID"
                                className="w-full bg-gradient-to-r from-white/20 to-white/10 border border-white/30 rounded-2xl px-6 py-4 text-white placeholder-white/50 focus:outline-none focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/20 transition-all duration-300 backdrop-blur-sm group-hover:border-white/40"
                            />
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <button
                            onClick={handleCheckStatus}
                            disabled={isLoading}
                            className="relative bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 hover:from-blue-600 hover:via-purple-600 hover:to-blue-600 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-500 transform hover:scale-[1.02] hover:shadow-[0_8px_30px_0_rgba(59,130,246,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                            <span className="relative flex items-center justify-center">
                                <span className="mr-2 text-xl">🔍</span>
                                查询状态
                            </span>
                        </button>

                        <button
                            onClick={handleClaim}
                            disabled={isLoading}
                            className="relative bg-gradient-to-r from-green-500 via-emerald-500 to-green-500 hover:from-green-600 hover:via-emerald-600 hover:to-green-600 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-500 transform hover:scale-[1.02] hover:shadow-[0_8px_30px_0_rgba(34,197,94,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                            <span className="relative flex items-center justify-center">
                                <span className="mr-2 text-xl animate-bounce">🎉</span>
                                抢红包
                            </span>
                        </button>
                    </div>

                    {status && (
                        <div className={`relative p-6 rounded-2xl backdrop-blur-sm transition-all duration-500 transform animate-in slide-in-from-bottom-4 mb-6 ${status.includes('成功')
                            ? 'bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-green-500/20 border border-green-500/40 text-green-200'
                            : status.includes('剩余')
                                ? 'bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 border border-blue-500/40 text-blue-200'
                                : 'bg-gradient-to-r from-red-500/20 via-pink-500/20 to-red-500/20 border border-red-500/40 text-red-200'
                            }`}>
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
                            <div className="relative flex items-start">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0 ${status.includes('成功')
                                    ? 'bg-green-500/30'
                                    : status.includes('剩余')
                                        ? 'bg-blue-500/30'
                                        : 'bg-red-500/30'
                                    }`}>
                                    <span className="text-lg">
                                        {status.includes('成功') ? '✅' : status.includes('剩余') ? 'ℹ️' : '❌'}
                                    </span>
                                </div>
                                <span className="whitespace-pre-line leading-relaxed font-medium">
                                    {status}
                                </span>
                            </div>
                        </div>
                    )}

                    {packetInfo && (
                        <div className="relative bg-gradient-to-br from-purple-500/15 via-pink-500/15 to-purple-500/15 border border-purple-500/30 rounded-2xl p-6 backdrop-blur-sm overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-purple-500/5 animate-pulse"></div>
                            <div className="relative">
                                <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                                    <span className="mr-3 text-2xl">📋</span>
                                    红包信息
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between bg-white/10 rounded-xl p-3">
                                            <span className="text-white/80 flex items-center">
                                                <span className="mr-2">👤</span>
                                                创建者:
                                            </span>
                                            <span className="text-white font-mono text-sm">
                                                {packetInfo.creator.slice(0, 6)}...{packetInfo.creator.slice(-4)}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between bg-white/10 rounded-xl p-3">
                                            <span className="text-white/80 flex items-center">
                                                <span className="mr-2">💰</span>
                                                总金额:
                                            </span>
                                            <span className="text-yellow-400 font-bold">
                                                {packetInfo.totalAmount} ETH
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between bg-white/10 rounded-xl p-3">
                                            <span className="text-white/80 flex items-center">
                                                <span className="mr-2">🎯</span>
                                                红包数量:
                                            </span>
                                            <span className="text-blue-400 font-bold">
                                                {packetInfo.totalCount} 个
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between bg-white/10 rounded-xl p-3">
                                            <span className="text-white/80 flex items-center">
                                                <span className="mr-2">📦</span>
                                                剩余数量:
                                            </span>
                                            <span className="text-green-400 font-bold">
                                                {packetInfo.totalCount - packetInfo.claimedCount} 个
                                            </span>
                                        </div>

                                        <div className="bg-white/10 rounded-xl p-3 sm:col-span-1">
                                            <span className="text-white/80 flex items-center mb-2">
                                                <span className="mr-2">💌</span>
                                                祝福语:
                                            </span>
                                            <span className="text-pink-300 italic">
                                                {packetInfo.message}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* 进度条 */}
                                <div className="mt-4">
                                    <div className="flex justify-between text-sm text-white/70 mb-2">
                                        <span>领取进度</span>
                                        <span>{Math.round((packetInfo.claimedCount / packetInfo.totalCount) * 100)}%</span>
                                    </div>
                                    <div className="w-full bg-white/20 rounded-full h-3">
                                        <div
                                            className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                                            style={{ width: `${(packetInfo.claimedCount / packetInfo.totalCount) * 100}%` }}
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}