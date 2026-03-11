/**
 * 自动签到模块
 */

const GameApi = require('../utils/gameApi');

class Signin {
    constructor(api) {
        this.api = api;
    }

    /**
     * 执行签到
     * @returns {Promise<{success: boolean, msg: string}>}
     */
    async run() {
        console.log('\n========== 开始自动签到 ==========\n');

        // 1. 检查签到状态
        const status = await this.api.getSignStatus();
        if (!status) {
            return { success: false, msg: '获取签到状态失败' };
        }

        if (status.signed) {
            this.api.log('今日已签到', 'warn');
            return { success: true, msg: '今日已签到' };
        }

        // 2. 执行签到
        const signResult = await this.api.doSign();
        if (!signResult.success) {
            this.api.log('签到失败: ' + signResult.msg, 'error');
            return { success: false, msg: signResult.msg };
        }

        this.api.log('签到成功!', 'success');

        // 3. 尝试领取奖励
        if (status.canClaim) {
            // 领取连续签到奖励
            for (let day = 1; day <= 7; day++) {
                const rewardResult = await this.api.claimSignReward(day);
                if (rewardResult.success) {
                    this.api.log(`领取第${day}天奖励成功: ${rewardResult.reward}`, 'success');
                }
            }
        }

        console.log('\n========== 签到完成 ==========\n');
        return { success: true, msg: '签到完成' };
    }

    /**
     * 仅检查签到状态（不执行签到）
     */
    async check() {
        const status = await this.api.getSignStatus();
        if (status) {
            return {
                signed: status.signed,
                canClaim: status.canClaim
            };
        }
        return null;
    }
}

module.exports = Signin;
