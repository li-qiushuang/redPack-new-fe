import { useState } from 'react'
import { useAccount, useWalletClient } from 'wagmi'
import { ethers, formatEther } from 'ethers'

// 红包合约ABI (根据您提供的合约生成)
const RED_PACKET_ABI = [
    "function createPacket(uint256 totalCount) external payable returns (bytes32)",
    "function claim(bytes32 packetId) external",
    "function calculateClaimAmount(bytes32 packetId) external view returns (uint256)",
    "function settlePacket(bytes32 packetId) external",
    "function getPacketInfo(bytes32 packetId) external view returns (address, uint256, uint256, uint256, uint256, bool)",
    "function hasClaimed(bytes32 packetId, address user) external view returns (bool)",
    "function getAllPacketIds() external view returns (bytes32[])",
    "event PacketCreated(bytes32 indexed packetId, address indexed creator, uint256 totalAmount, uint256 totalCount)",
    "event PacketClaimed(bytes32 indexed packetId, address indexed claimer, uint256 amount)",
    "event PacketSettled(bytes32 indexed packetId, address indexed settler, uint256 refundAmount)"
]

const RED_PACKET_ADDRESS = "0x4f3181870eA5D23b55e6B01799d3D454cdf6B9A9"

export const useRedPacket = () => {
    const { address } = useAccount()
    const { data: walletClient } = useWalletClient()
    const [error, setError] = useState(null)

    // 获取合约实例
    const getContract = async () => {
        if (!walletClient) {
            throw new Error("请先连接钱包")
        }

        const provider = new ethers.BrowserProvider(walletClient)
        const signer = await provider.getSigner()
        return new ethers.Contract(RED_PACKET_ADDRESS, RED_PACKET_ABI, signer)
    }

    // 发送红包 - 根据合约修改参数
    const sendRedPacket = async (amount, count, message) => {
        try {
            const contract = await getContract()

            // 手动设置gas限制
            const gasLimit = 300000

            // 根据合约，createPacket只需要totalCount参数，金额通过msg.value传递
            const tx = await contract.createPacket(count, {
                value: amount,
                gasLimit: gasLimit
            })

            const receipt = await tx.wait()

            console.log('receipt----', receipt)

            // 解析PacketCreated事件获取packetId
            let packetId = null
            const contractInterface = new ethers.Interface(RED_PACKET_ABI) // 你的合约ABI
            if (receipt.logs) {
                for (const log of receipt.logs) {
                    try {
                        const parsedLog = contractInterface.parseLog(log)
                        if (parsedLog && parsedLog.name === "PacketCreated") {
                            packetId = parsedLog.args.packetId
                            console.log('PacketCreated event found, packetId:', packetId)
                            break
                        }
                    } catch (error) {
                        continue
                    }
                }
            }

            return {
                success: true,
                hash: receipt.hash,
                packetId: packetId
            }
        } catch (err) {
            console.error("发送红包错误:", err)
            setError(err.message)
            return { success: false, error: err.message }
        }
    }

    // 抢红包 - 修改为使用bytes32类型的packetId
    const claimRedPacket = async (packetId) => {
        try {
            const contract = await getContract()

            // 手动设置gas限制
            const gasLimit = 200000

            // 首先检查可领取金额
            const claimableAmount = await contract.calculateClaimAmount(packetId)
            if (claimableAmount === 0) {
                return { success: false, error: "没有可领取的金额或红包已结束" }
            }

            // 检查是否已经领取过
            const hasClaimed = await contract.hasClaimed(packetId, address)
            if (hasClaimed) {
                return { success: false, error: "您已经领取过这个红包" }
            }

            const tx = await contract.claim(packetId, {
                gasLimit: gasLimit
            })

            const receipt = await tx.wait()

            // 解析PacketClaimed事件获取领取金额
            let claimedAmount = 0

            const contractInterface = new ethers.Interface(RED_PACKET_ABI) // 你的合约ABI
            if (receipt.logs) {
                for (const log of receipt.logs) {
                    try {
                        const parsedLog = contractInterface.parseLog(log)
                        if (parsedLog && parsedLog.name === "PacketClaimed") {
                            claimedAmount = parsedLog.args.amount
                            console.log('PacketCreated event found, packetId:', claimedAmount)
                            break
                        }
                    } catch (error) {
                        continue
                    }
                }
            }

            return {
                success: true,
                amount: claimedAmount,
                hash: receipt.hash
            }
        } catch (err) {
            console.error("抢红包错误:", err)
            setError(err.message)
            return { success: false, error: err.message }
        }
    }

    // 检查红包状态
    const checkRedPacketStatus = async (packetId) => {
        try {
            console.log('开始查询红包状态-packetId-', packetId)
            const contract = await getContract()
            console.log('合约实例获取成功')
            const info = await contract.getPacketInfo(packetId)
            console.log('查询到的数据', info)
            console.log(formatEther(info[1]))
            console.log(info[2].toString())
            console.log(info[2].toString())
            console.log(await contract.hasClaimed(packetId, address))


            return {
                creator: info[0],
                totalAmount: formatEther(info[1]),
                totalCount: info[2].toString(),
                claimedCount: info[3].toString(),
                remainingAmount: formatEther(info[4]),
                isActive: info[5],
                claimed: await contract.hasClaimed(packetId, address)
            }
        } catch (err) {
            console.error("检查红包状态错误:", err)
            setError(err.message)
            throw new Error("获取红包信息失败")
        }
    }

    // 计算可领取金额
    const calculateClaimAmount = async (packetId) => {
        try {
            const contract = await getContract()
            const amount = await contract.calculateClaimAmount(packetId)
            return formatEther(amount)
        } catch (err) {
            console.error("计算可领取金额错误:", err)
            return "0"
        }
    }

    // 获取所有红包ID
    const getAllPacketIds = async () => {
        try {
            const contract = await getContract()
            return await contract.getAllPacketIds()
        } catch (err) {
            console.error("获取所有红包ID错误:", err)
            return []
        }
    }

    // 获取用户创建的所有红包
    const getMyCreatedPackets = async () => {
        try {
            console.log('开始获取我的红包...')
            const contract = await getContract()
            console.log('合约实例获取成功')
            const allPacketIds = await contract.getAllPacketIds()
            console.log('所有红包ID:', allPacketIds)

            // 获取当前用户地址并转换为小写
            const currentAddress = address.toLowerCase()
            console.log('当前用户地址:', currentAddress)

            const myPackets = []

            for (const packetId of allPacketIds) {
                console.log('处理红包ID:', packetId)
                const info = await contract.getPacketInfo(packetId)
                console.log('红包信息:', info)

                // 将合约返回的地址也转换为小写进行比较
                const creatorAddress = info[0].toLowerCase()
                console.log('创建者地址:', creatorAddress)
                console.log('是否匹配:', creatorAddress === currentAddress)

                if (creatorAddress === currentAddress) {
                    myPackets.push({
                        packetId,
                        creator: info[0],
                        totalAmount: formatEther(info[1]),
                        totalCount: info[2].toString(),
                        claimedCount: info[3].toString(),
                        remainingAmount: formatEther(info[4]),
                        isActive: info[5]
                    })
                }
            }

            console.log('最终我的红包列表:', myPackets)
            return myPackets
        } catch (err) {
            console.error("获取我的红包错误:", err)
            return []
        }
    }

    return {
        sendRedPacket,
        claimRedPacket,
        checkRedPacketStatus,
        calculateClaimAmount,
        getAllPacketIds,
        getMyCreatedPackets,
        error
    }
}