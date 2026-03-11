/**
 * 花灵派对任务模块
 * 任务: 1.赠送爱心20次 2.打扫派对20次 3.浇水20次
 */

const GameApi = require('../utils/gameApi');
const config = require('../config');

class Party {
    constructor(api) {
        this.api = api;
        this.target = config.party.targetCount;
    }

    /**
     * 执行花灵派对所有任务
     * @returns {Promise<{success: boolean, msg: string}>}
     */
    async run() {
        console.log('\n========== 开始花灵派对任务 ==========\n');

        // 1. 获取派对状态
        const status = await this.api.getPartyStatus();
        if (!status) {
            return { success: false, msg: '获取派对状态失败' };
        }

        const tasks = status.tasks || [];
        const results = {
            giveLove: { done: 0, claimed: false },
            clean: { done: 0, claimed: false },
            water: { done: 0, claimed: false }
        };

        // 2. 执行任务
        for (const task of tasks) {
            if (task.name.includes('爱心')) {
                const result = await this.doGiveLove(task);
                results.giveLove = result;
            } else if (task.name.includes('打扫')) {
                const result = await this.doClean(task);
                results.clean = result;
            } else if (task.name.includes('浇水')) {
                const result = await this.doWater(task);
                results.water = result;
            }
        }

        // 3. 检查并领取奖励
        await this.checkAndClaimRewards(tasks);

        console.log('\n========== 花灵派对任务完成 ==========');
        console.log(`赠送爱心: ${results.giveLove.done}/${this.target.giveLove}`);
        console.log(`打扫派对: ${results.clean.done}/${this.target.clean}`);
        console.log(`浇水派对: ${results.water.done}/${this.target.water}`);
        console.log('========================================\n');

        return { success: true, msg: '花灵派对任务完成' };
    }

    /**
     * 执行赠送爱心任务
     */
    async doGiveLove(task) {
        let done = task.current || 0;
        const target = this.target.giveLove;
        const need = target - done;

        if (need <= 0) {
            this.api.log(`赠送爱心已完成 (${done}/${target})`, 'warn');
            return { done, claimed: task.canClaim };
        }

        this.api.log(`开始赠送爱心，还需 ${need} 次...`);

        // 每轮赠送次数
        const perRound = 1;
        let rounds = Math.ceil(need / perRound);

        for (let i = 0; i < rounds; i++) {
            const result = await this.api.giveLove(perRound);
            if (result.success) {
                done += result.count;
                this.api.log(`赠送爱心: ${done}/${target}`);
            }
            await this.sleep(config.run.requestInterval);
        }

        return { done, claimed: false };
    }

    /**
     * 执行打扫派对任务
     */
    async doClean(task) {
        let done = task.current || 0;
        const target = this.target.clean;
        const need = target - done;

        if (need <= 0) {
            this.api.log(`打扫派对已完成 (${done}/${target})`, 'warn');
            return { done, claimed: task.canClaim };
        }

        this.api.log(`开始打扫派对，还需 ${need} 次...`);

        const perRound = 1;
        let rounds = Math.ceil(need / perRound);

        for (let i = 0; i < rounds; i++) {
            const result = await this.api.cleanParty(perRound);
            if (result.success) {
                done += result.count;
                this.api.log(`打扫派对: ${done}/${target}`);
            }
            await this.sleep(config.run.requestInterval);
        }

        return { done, claimed: false };
    }

    /**
     * 执行浇水任务
     */
    async doWater(task) {
        let done = task.current || 0;
        const target = this.target.water;
        const need = target - done;

        if (need <= 0) {
            this.api.log(`浇水派对已完成 (${done}/${target})`, 'warn');
            return { done, claimed: task.canClaim };
        }

        this.api.log(`开始浇水派对，还需 ${need} 次...`);

        const perRound = 1;
        let rounds = Math.ceil(need / perRound);

        for (let i = 0; i < rounds; i++) {
            const result = await this.api.waterParty(perRound);
            if (result.success) {
                done += result.count;
                this.api.log(`浇水派对: ${done}/${target}`);
            }
            await this.sleep(config.run.requestInterval);
        }

        return { done, claimed: false };
    }

    /**
     * 检查并领取奖励
     */
    async checkAndClaimRewards(tasks) {
        for (const task of tasks) {
            // 检查任务是否完成
            const isDone = (task.current || 0) >= task.target;
            
            if (isDone && !task.canClaim) {
                // 任务完成但未领取，需要再执行一次
                if (task.name.includes('爱心')) {
                    await this.api.giveLove(1);
                } else if (task.name.includes('打扫')) {
                    await this.api.cleanParty(1);
                } else if (task.name.includes('浇水')) {
                    await this.api.waterParty(1);
                }
                await this.sleep(config.run.requestInterval);
            }

            // 尝试领取奖励
            if (task.canClaim) {
                const result = await this.api.claimPartyReward(task.id);
                if (result.success) {
                    this.api.log(`领取${task.name}奖励成功: ${result.reward}`, 'success');
                }
            }
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = Party;
