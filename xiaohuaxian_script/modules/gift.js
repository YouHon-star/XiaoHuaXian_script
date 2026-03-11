/**
 * 在线礼包模块
 * 功能: 领取主界面的在线礼包的三个礼品，消耗完所有抽奖次数
 */

const GameApi = require('../utils/gameApi');

class Gift {
    constructor(api) {
        this.api = api;
    }

    /**
     * 执行在线礼包
     * @returns {Promise<{success: boolean, msg: string}>}
     */
    async run() {
        console.log('\n========== 开始在线礼包 ==========\n');

        // 1. 获取礼包状态
        const status = await this.api.getGiftStatus();
        if (!status) {
            return { success: false, msg: '获取礼包状态失败' };
        }

        let giftClaimed = 0;
        let lotteryCount = 0;

        // 2. 领取礼包
        const gifts = status.gifts || [];
        for (const gift of gifts) {
            if (gift.canClaim && !gift.claimed) {
                const result = await this.api.claimGift(gift.id);
                if (result.success) {
                    giftClaimed++;
                    this.api.log(`领取礼包${gift.id}成功: ${result.reward}`, 'success');
                }
            }
            await this.sleep(500);
        }

        // 3. 抽奖
        const lotteryTimes = status.lotteryTimes || 0;
        if (lotteryTimes > 0) {
            this.api.log(`开始抽奖，剩余次数: ${lotteryTimes}`);
            
            for (let i = 0; i < lotteryTimes; i++) {
                const result = await this.api.doLottery();
                if (result.success) {
                    lotteryCount++;
                    this.api.log(`第${lotteryCount}次抽奖: ${result.reward}`, 'success');
                }
                await this.sleep(1000);
            }
        } else {
            this.api.log('没有抽奖次数', 'warn');
        }

        console.log('\n========== 在线礼包完成 ==========');
        console.log(`领取礼包: ${giftClaimed} 个`);
        console.log(`抽奖次数: ${lotteryCount} 次`);
        console.log('==================================\n');

        return { 
            success: true, 
            msg: `领取${giftClaimed}个礼包, 抽奖${lotteryCount}次` 
        };
    }

    /**
     * 仅领取礼包
     */
    async claimGiftsOnly() {
        console.log('\n========== 领取在线礼包 ==========\n');
        
        const status = await this.api.getGiftStatus();
        if (!status) return { success: false, msg: '获取礼包状态失败' };

        let count = 0;
        const gifts = status.gifts || [];

        for (const gift of gifts) {
            if (gift.canClaim && !gift.claimed) {
                const result = await this.api.claimGift(gift.id);
                if (result.success) {
                    count++;
                    this.api.log(`领取礼包${gift.id}: ${result.reward}`, 'success');
                }
            }
            await this.sleep(500);
        }

        this.api.log(`共领取 ${count} 个礼包`, 'success');
        return { success: true, count };
    }

    /**
     * 仅抽奖
     */
    async lotteryOnly() {
        console.log('\n========== 开始抽奖 ==========\n');
        
        const status = await this.api.getGiftStatus();
        if (!status) return { success: false, msg: '获取礼包状态失败' };

        const times = status.lotteryTimes || 0;
        
        if (times <= 0) {
            this.api.log('没有抽奖次数', 'warn');
            return { success: true, count: 0 };
        }

        let count = 0;
        
        for (let i = 0; i < times; i++) {
            const result = await this.api.doLottery();
            if (result.success) {
                count++;
                this.api.log(`第${count}次: ${result.reward}`, 'success');
            }
            await this.sleep(1000);
        }

        this.api.log(`共抽奖 ${count} 次`, 'success');
        return { success: true, count };
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = Gift;
