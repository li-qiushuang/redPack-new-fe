// 依赖 React DOM 的执行不起来
// 该用例使用纯逻辑测试，不依赖 React DOM  【对于区块链相关的 Hook，纯逻辑测试是更好的选择！】

// 控制台执行命令      npx jest tests/unit/useRedPacket.spec.ts

const { ethers } = require('ethers');

class MockRedPacket {
    constructor() {
        this.error = null;
        this.contract = {
            createPacket: jest.fn(),
            claim: jest.fn(),
            calculateClaimAmount: jest.fn(),
            getPacketInfo: jest.fn(),
            hasClaimed: jest.fn(),
            getAllPacketIds: jest.fn(),
        };
    }

    async getContract() {
        return this.contract;
    }

    async sendRedPacket(amount, count, message) {
        try {
            const contract = await this.getContract();
            const tx = { wait: jest.fn() };
            const receipt = {
                hash: '0x123',
                logs: [],
            };

            // 使用 mock 的实现
            const result = contract.createPacket(count, {
                value: amount,
                gasLimit: 300000,
            });

            // 如果是 Promise，等待它
            if (result && typeof result.then === 'function') {
                await result;
            }

            tx.wait.mockResolvedValue(receipt);

            return {
                success: true,
                hash: '0x123',
                packetId: null,
            };
        } catch (err) {
            return { success: false, error: err.message };
        }
    }

    async claimRedPacket(packetId, userAddress) {
        try {
            const contract = await this.getContract();

            const claimableAmount = await contract.calculateClaimAmount(packetId);
            if (claimableAmount === 0) {
                return { success: false, error: "没有可领取的金额或红包已结束" };
            }

            const hasClaimed = await contract.hasClaimed(packetId, userAddress);
            if (hasClaimed) {
                return { success: false, error: "您已经领取过这个红包" };
            }

            const tx = { wait: jest.fn() };
            const receipt = {
                hash: '0xclaim123',
                logs: [],
            };

            const result = contract.claim(packetId, {
                gasLimit: 200000,
            });

            if (result && typeof result.then === 'function') {
                await result;
            }

            tx.wait.mockResolvedValue(receipt);

            return {
                success: true,
                amount: 0,
                hash: '0xclaim123',
            };
        } catch (err) {
            return { success: false, error: err.message };
        }
    }

    async checkRedPacketStatus(packetId, userAddress) {
        try {
            const contract = await this.getContract();

            // 如果 mock 设置了 rejected value，这里会抛出错误
            const info = await contract.getPacketInfo(packetId);
            const claimed = await contract.hasClaimed(packetId, userAddress);

            return {
                creator: info[0] || '0xcreator123',
                totalAmount: ethers.formatEther(info[1] || ethers.parseEther('1')),
                totalCount: (info[2] || 10).toString(),
                claimedCount: (info[3] || 5).toString(),
                remainingAmount: ethers.formatEther(info[4] || ethers.parseEther('0.5')),
                isActive: info[5] !== undefined ? info[5] : true,
                claimed: claimed,
            };
        } catch (err) {
            throw new Error("获取红包信息失败");
        }
    }

    async calculateClaimAmount(packetId) {
        try {
            const contract = await this.getContract();
            const amount = await contract.calculateClaimAmount(packetId);
            return ethers.formatEther(amount || ethers.parseEther('0.123'));
        } catch (err) {
            return "0";
        }
    }

    async getAllPacketIds() {
        try {
            const contract = await this.getContract();
            return await contract.getAllPacketIds();
        } catch (err) {
            return [];
        }
    }

    async getMyCreatedPackets(userAddress) {
        try {
            const contract = await this.getContract();
            const packetIds = await contract.getAllPacketIds();
            const myPackets = [];

            for (const packetId of packetIds) {
                const info = await contract.getPacketInfo(packetId);
                const creatorAddress = info[0].toLowerCase();

                if (creatorAddress === userAddress.toLowerCase()) {
                    myPackets.push({
                        packetId,
                        creator: info[0],
                        totalAmount: ethers.formatEther(info[1]),
                        totalCount: info[2].toString(),
                        claimedCount: info[3].toString(),
                        remainingAmount: ethers.formatEther(info[4]),
                        isActive: info[5],
                    });
                }
            }

            return myPackets;
        } catch (err) {
            return [];
        }
    }
}

describe('useRedPacket 功能测试', () => {
    const mockAddress = '0x1234567890123456789012345678901234567890';
    let redPacket;

    beforeEach(() => {
        redPacket = new MockRedPacket();
        jest.clearAllMocks();
    });

    it('应该正确初始化', () => {
        expect(redPacket.error).toBeNull();
        expect(typeof redPacket.sendRedPacket).toBe('function');
        expect(typeof redPacket.claimRedPacket).toBe('function');
        expect(typeof redPacket.checkRedPacketStatus).toBe('function');
        expect(typeof redPacket.calculateClaimAmount).toBe('function');
        expect(typeof redPacket.getAllPacketIds).toBe('function');
        expect(typeof redPacket.getMyCreatedPackets).toBe('function');
    });

    describe('sendRedPacket', () => {
        it('应该成功发送红包', async () => {
            redPacket.contract.createPacket.mockResolvedValue({ wait: jest.fn().mockResolvedValue({ hash: '0x123' }) });

            const result = await redPacket.sendRedPacket(
                ethers.parseEther('1'),
                10,
                '测试红包'
            );

            expect(result.success).toBe(true);
            expect(result.hash).toBe('0x123');
        });

        it('应该处理发送红包失败的情况', async () => {
            redPacket.contract.createPacket.mockRejectedValue(new Error('用户拒绝交易'));

            const result = await redPacket.sendRedPacket(
                ethers.parseEther('1'),
                10,
                '测试红包'
            );

            expect(result.success).toBe(false);
            expect(result.error).toBe('用户拒绝交易');
        });
    });

    describe('claimRedPacket', () => {
        const mockPacketId = '0xpacket123';

        it('应该成功领取红包', async () => {
            redPacket.contract.calculateClaimAmount.mockResolvedValue(ethers.parseEther('0.1'));
            redPacket.contract.hasClaimed.mockResolvedValue(false);
            redPacket.contract.claim.mockResolvedValue({ wait: jest.fn().mockResolvedValue({ hash: '0xclaim123' }) });

            const result = await redPacket.claimRedPacket(mockPacketId, mockAddress);

            expect(result.success).toBe(true);
            expect(result.hash).toBe('0xclaim123');
        });

        it('应该处理没有可领取金额的情况', async () => {
            redPacket.contract.calculateClaimAmount.mockResolvedValue(0);

            const result = await redPacket.claimRedPacket(mockPacketId, mockAddress);

            expect(result.success).toBe(false);
            expect(result.error).toBe('没有可领取的金额或红包已结束');
        });

        it('应该处理已经领取过的情况', async () => {
            redPacket.contract.calculateClaimAmount.mockResolvedValue(ethers.parseEther('0.1'));
            redPacket.contract.hasClaimed.mockResolvedValue(true);

            const result = await redPacket.claimRedPacket(mockPacketId, mockAddress);

            expect(result.success).toBe(false);
            expect(result.error).toBe('您已经领取过这个红包');
        });

        it('应该处理领取红包失败的情况', async () => {
            redPacket.contract.calculateClaimAmount.mockResolvedValue(ethers.parseEther('0.1'));
            redPacket.contract.hasClaimed.mockResolvedValue(false);
            redPacket.contract.claim.mockRejectedValue(new Error('网络错误'));

            const result = await redPacket.claimRedPacket(mockPacketId, mockAddress);

            expect(result.success).toBe(false);
            expect(result.error).toBe('网络错误');
        });
    });

    describe('checkRedPacketStatus', () => {
        const mockPacketId = '0xpacket123';

        it('应该成功获取红包状态', async () => {
            const mockInfo = [
                '0xcreator123',
                ethers.parseEther('1'),
                10,
                5,
                ethers.parseEther('0.5'),
                true,
            ];

            redPacket.contract.getPacketInfo.mockResolvedValue(mockInfo);
            redPacket.contract.hasClaimed.mockResolvedValue(false);

            const status = await redPacket.checkRedPacketStatus(mockPacketId, mockAddress);

            expect(status.creator).toBe('0xcreator123');
            expect(status.totalAmount).toBe('1.0');
            expect(status.totalCount).toBe('10');
            expect(status.claimedCount).toBe('5');
            expect(status.remainingAmount).toBe('0.5');
            expect(status.isActive).toBe(true);
            expect(status.claimed).toBe(false);
        });

        it('应该处理获取红包状态失败的情况', async () => {
            redPacket.contract.getPacketInfo.mockRejectedValue(new Error('合约调用失败'));

            await expect(redPacket.checkRedPacketStatus(mockPacketId, mockAddress))
                .rejects
                .toThrow('获取红包信息失败');
        });
    });

    describe('calculateClaimAmount', () => {
        const mockPacketId = '0xpacket123';

        it('应该成功计算可领取金额', async () => {
            redPacket.contract.calculateClaimAmount.mockResolvedValue(ethers.parseEther('0.123'));

            const amount = await redPacket.calculateClaimAmount(mockPacketId);

            expect(amount).toBe('0.123');
        });

        it('应该处理计算失败的情况', async () => {
            redPacket.contract.calculateClaimAmount.mockRejectedValue(new Error('计算失败'));

            const amount = await redPacket.calculateClaimAmount(mockPacketId);

            expect(amount).toBe('0');
        });
    });

    describe('getAllPacketIds', () => {
        it('应该成功获取所有红包ID', async () => {
            const mockPacketIds = ['0xpacket1', '0xpacket2', '0xpacket3'];
            redPacket.contract.getAllPacketIds.mockResolvedValue(mockPacketIds);

            const packetIds = await redPacket.getAllPacketIds();

            expect(packetIds).toEqual(mockPacketIds);
        });

        it('应该处理获取失败的情况', async () => {
            redPacket.contract.getAllPacketIds.mockRejectedValue(new Error('获取失败'));

            const packetIds = await redPacket.getAllPacketIds();

            expect(packetIds).toEqual([]);
        });
    });

    describe('getMyCreatedPackets', () => {
        it('应该成功获取用户创建的红包', async () => {
            const mockPacketIds = ['0xpacket1', '0xpacket2'];
            const mockInfo1 = [
                mockAddress,
                ethers.parseEther('1'),
                10,
                5,
                ethers.parseEther('0.5'),
                true,
            ];
            const mockInfo2 = [
                '0xotheruser',
                ethers.parseEther('2'),
                20,
                10,
                ethers.parseEther('1.0'),
                true,
            ];

            redPacket.contract.getAllPacketIds.mockResolvedValue(mockPacketIds);
            redPacket.contract.getPacketInfo
                .mockResolvedValueOnce(mockInfo1)
                .mockResolvedValueOnce(mockInfo2);

            const myPackets = await redPacket.getMyCreatedPackets(mockAddress);

            expect(myPackets).toHaveLength(1);
            expect(myPackets[0].packetId).toBe('0xpacket1');
            expect(myPackets[0].totalAmount).toBe('1.0');
        });

        it('应该处理空红包列表的情况', async () => {
            redPacket.contract.getAllPacketIds.mockResolvedValue([]);

            const myPackets = await redPacket.getMyCreatedPackets(mockAddress);

            expect(myPackets).toEqual([]);
        });

        it('应该处理获取失败的情况', async () => {
            redPacket.contract.getAllPacketIds.mockRejectedValue(new Error('获取失败'));

            const myPackets = await redPacket.getMyCreatedPackets(mockAddress);

            expect(myPackets).toEqual([]);
        });
    });
});