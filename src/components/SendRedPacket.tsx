import { useState } from 'react'
import { useAccount } from 'wagmi'
import { parseEther } from 'ethers'
import { useRedPacket } from '@/hooks/useRedPacket'

export const SendRedPacket = () => {
    const { isConnected } = useAccount()
    const { sendRedPacket } = useRedPacket()
    const [amount, setAmount] = useState('')
    const [count, setCount] = useState('')
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [status, setStatus] = useState('')

    const handleSubmit = async (e: any) => {
        e.preventDefault()

        console.log('isConnected---', isConnected)

        if (!isConnected) {
            setStatus('请先连接钱包')
            return
        }

        if (!amount || !count) {
            setStatus('请填写金额和红包数量')
            return
        }

        // setIsLoading(true)
        setStatus('发送中...')

        try {
            const totalAmount = parseEther(amount)
            const result = await sendRedPacket(totalAmount, parseInt(count), message || '恭喜发财!')
            console.log('result', result)

            if (result.success) {
                // 显示红包ID和交易哈希
                setStatus(`红包发送成功! 
                  交易哈希: ${result.hash}
                  红包ID: ${result.packetId}`)
                setAmount('')
                setCount('')
                setMessage('')
            } else {
                setStatus(`发送失败: ${result.error}`)
            }
        } catch (error) {
            console.error('完整错误信息:', error)
            setStatus(`发送失败: ${error.message}`)
        } finally {
            // setIsLoading(false)
        }
    }

    return (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl max-w-g mx-auto">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <span className="mr-3 text-3xl">🎁</span>
                发红包
            </h2>

            {!isConnected ? (
                <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4 mb-6 backdrop-blur-sm">
                    <div className="flex items-center text-yellow-300">
                        <span className="mr-2 text-xl">⚠️</span>
                        请先连接钱包以发送红包
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-white/90 font-medium text-sm uppercase tracking-wide">
                            总金额 (ETH)
                        </label>
                        <input
                            type="number"
                            step="0.001"
                            min="0.001"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="输入红包总金额"
                            className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 transition-all backdrop-blur-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-white/90 font-medium text-sm uppercase tracking-wide">
                            红包数量
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={count}
                            onChange={(e) => setCount(e.target.value)}
                            placeholder="输入红包数量"
                            className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 transition-all backdrop-blur-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-white/90 font-medium text-sm uppercase tracking-wide">
                            祝福语 (可选)
                        </label>
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="恭喜发财，万事如意!"
                            className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 transition-all backdrop-blur-sm"
                        />
                    </div>

                    <button
                        type="submit"
                        // disabled={isLoading}
                        className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        {/* {isLoading ? '发送中...' : '发送红包'} */}
                        <span className="flex items-center justify-center">
                            <span className="mr-2 text-xl">🧧</span>
                            发送红包
                        </span>
                    </button>

                    {status && (
                        <div className={`p-4 rounded-xl backdrop-blur-sm transition-all duration-300 ${status.includes('成功')
                            ? 'bg-green-500/20 border border-green-500/50 text-green-300'
                            : 'bg-red-500/20 border border-red-500/50 text-red-300'
                            }`}>
                            <div className="flex items-start">
                                <span className="mr-2 text-lg flex-shrink-0">
                                    {status.includes('成功') ? '✅' : '❌'}
                                </span>
                                <span className="whitespace-pre-line leading-relaxed">
                                    {status}
                                </span>
                            </div>
                        </div>
                    )}
                </form>
            )}
        </div>
    )
}