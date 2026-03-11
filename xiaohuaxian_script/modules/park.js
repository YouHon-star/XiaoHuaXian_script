/**
 * 花仙乐园模块
 * 功能: 领取骰子并使用，走到花仙宝藏格子正常消耗完所有骰子
 */

const GameApi = require('../utils/gameApi');

class Park {
    constructor(api) {
        this.api = api;
    }

    /**
     * 执行花仙乐园
     * @returns {Promise<{success: boolean, msg: string}>}
     */
    async run() {
        console.log('\n========== 开始花仙乐园 ==========\n');

        // 1. 获取乐园状态
        const status = await this.api.getParkStatus();
        if (!status) {
            return { success: false, msg: '获取乐园状态失败' };
        }

        this.api.log(`当前骰子数量: ${status.diceCount}`);
        this.api.log(`当前位置: ${status.position}/${status.maxPosition}`);

        if (status.diceCount <= 0) {
            this.api.log('没有骰子可使用', 'warn');
            return { success: true, msg: '没有骰子' };
        }

        let diceUsed = 0;
        let diceRemaining = status.diceCount;

        // 2. 循环使用骰子
        while (diceRemaining > 0) {
            const result = await this.api.rollDice();
            
            if (!result.success) {
                this.api.log('掷骰子失败: ' + result.msg, 'error');
                break;
            }

            diceUsed++;
            diceRemaining--;
            diceUsed = status.diceCount - diceRemaining;

            this.api.log(`第${diceUsed}次掷骰: 前进${result.step}步, 位置${result.position}/${status.maxPosition}`);

            // 检查是否到达宝藏
            if (result.isTreasure) {
                this.api.log(`到达宝藏格子! 获得: ${result.reward || '奖励'}`, 'success');
            }

            // 延迟，避免请求过快
            await this.sleep(1000);
        }

        console.log('\n========== 花仙乐园完成 ==========');
        console.log(`使用骰子: ${diceUsed} 个`);
        console.log(`当前位置: ${status.position}/${status.maxPosition}`);
        console.log('==================================\n');

        return { success: true, msg: `使用${diceUsed}个骰子` };
    }

    /**
     * 仅领取骰子
     */
    async claimDiceOnly() {
        console.log('\n========== 领取骰子 ==========\n');
        
        const result = await this.api.claimDice();
        
        if (result.success) {
            this.api.log(`领取骰子成功，当前有 ${result.diceCount} 个骰子`, 'success');
            return { success: true, diceCount: result.diceCount };
        } else {
            this.api.log('领取骰子失败: ' + result.msg, 'error');
            return { success: false, msg: result.msg };
        }
    }

    /**
     * 仅使用骰子（不领取）
     */
    async useDiceOnly() {
        console.log('\n========== 使用骰子 ==========\n');
        
        const status = await this.api.getParkStatus();
        if (!status || status.diceCount <= 0) {
            return { success: true, msg: '没有骰子' };
        }

        let diceUsed = 0;
        
        while (status.diceCount > 0) {
            const result = await this.api.rollDice();
            
            if (!result.success) {
                break;
            }

            diceUsed++;
            status.diceCount--;

            this.api.log(`第${diceUsed}次: 前进${result.step}步, 位置${result.position}`);

            if (result.isTreasure) {
                this.api.log(`宝藏! 获得: ${result.reward}`, 'success');
            }

            await this.sleep(1000);
        }

        this.api.log(`共使用 ${diceUsed} 个骰子`, 'success');
        return { success: true, diceUsed };
    }

    /**
     * 完整流程：领取骰子 + 使用
     */
    async claimAndUse() {
        // 1. 领取骰子
        const claimResult = await this.claimDiceOnly();
        
        // 2. 使用骰子
        if (claimResult.success && claimResult.diceCount > 0) {
            return await this.useDiceOnly();
        }
        
        return claimResult;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = Park;
