/**
 * 家园功能模块 - 浇水、施肥、收花、种花
 */

const GameApi = require('../utils/gameApi');
const config = require('../config');

class Garden {
    constructor(api) {
        this.api = api;
    }

    /**
     * 执行家园功能
     * @returns {Promise<{success: boolean, msg: string}>}
     */
    async run() {
        console.log('\n========== 开始家园操作 ==========\n');

        // 1. 获取家园状态
        const status = await this.api.getGardenStatus();
        if (!status) {
            return { success: false, msg: '获取家园状态失败' };
        }

        const plots = status.plots || [];
        let harvestCount = 0;
        let plantCount = 0;
        let waterCount = 0;
        let fertilizeCount = 0;

        // 2. 遍历所有土地
        for (const plot of plots) {
            // 收获成熟的花朵
            if (plot.canHarvest) {
                const result = await this.api.harvest(plot.id);
                if (result.success) {
                    harvestCount++;
                    this.api.log(`土地${plot.id}收获成功: ${result.reward}`, 'success');
                }
            }

            // 浇水
            const waterResult = await this.api.water(plot.id);
            if (waterResult.success) {
                waterCount++;
            }

            // 施肥
            const fertilizeResult = await this.api.fertilize(plot.id);
            if (fertilizeResult.success) {
                fertilizeCount++;
            }

            // 延迟，避免请求过快
            await this.sleep(500);
        }

        // 3. 种花（如果有配置）
        const plantFlowerId = config.garden.plantFlowerId;
        if (plantFlowerId) {
            const emptyPlots = plots.filter(p => p.status === 'empty');
            const plotsToUse = Math.min(emptyPlots.length, config.garden.plotsToUse);

            for (let i = 0; i < plotsToUse; i++) {
                const plot = emptyPlots[i];
                const result = await this.api.plant(plot.id, plantFlowerId);
                if (result.success) {
                    plantCount++;
                    this.api.log(`土地${plot.id}种植成功: ${plantFlowerId}`, 'success');
                }
                await this.sleep(500);
            }
        }

        console.log('\n========== 家园操作完成 ==========');
        console.log(`收获: ${harvestCount} 朵`);
        console.log(`浇水: ${waterCount} 次`);
        console.log(`施肥: ${fertilizeCount} 次`);
        console.log(`种植: ${plantCount} 颗`);
        console.log('==================================\n');

        return { 
            success: true, 
            msg: `收获${harvestCount}朵, 浇水${waterCount}次, 施肥${fertilizeCount}次, 种植${plantCount}颗` 
        };
    }

    /**
     * 仅收获
     */
    async harvest() {
        console.log('\n========== 开始收获 ==========\n');
        const status = await this.api.getGardenStatus();
        if (!status) return { success: false, msg: '获取家园状态失败' };

        let count = 0;
        for (const plot of status.plots || []) {
            if (plot.canHarvest) {
                const result = await this.api.harvest(plot.id);
                if (result.success) {
                    count++;
                    this.api.log(`收获土地${plot.id}`, 'success');
                }
            }
        }

        this.api.log(`共收获 ${count} 朵', 'success');
        return { success: true, count };
    }

    /**
     * 仅浇水
     */
    async water() {
        console.log('\n========== 开始浇水 ==========\n');
        const status = await this.api.getGardenStatus();
        if (!status) return { success: false, msg: '获取家园状态失败' };

        let count = 0;
        for (const plot of status.plots || []) {
            if (plot.flowerId) {
                const result = await this.api.water(plot.id);
                if (result.success) {
                    count++;
                }
            }
        }

        this.api.log(`共浇水 ${count} 次', 'success');
        return { success: true, count };
    }

    /**
     * 仅施肥
     */
    async fertilize() {
        console.log('\n========== 开始施肥 ==========\n');
        const status = await this.api.getGardenStatus();
        if (!status) return { success: false, msg: '获取家园状态失败' };

        let count = 0;
        for (const plot of status.plots || []) {
            if (plot.flowerId) {
                const result = await this.api.fertilize(plot.id);
                if (result.success) {
                    count++;
                }
            }
        }

        this.api.log(`共施肥 ${count} 次', 'success');
        return { success: true, count };
    }

    /**
     * 仅种植
     */
    async plant(flowerId) {
        const plantId = flowerId || config.garden.plantFlowerId;
        if (!plantId) {
            return { success: false, msg: '未配置要种植的花朵ID' };
        }

        console.log(`\n========== 开始种植 ${plantId} ==========\n`);
        const status = await this.api.getGardenStatus();
        if (!status) return { success: false, msg: '获取家园状态失败' };

        let count = 0;
        const emptyPlots = (status.plots || []).filter(p => p.status === 'empty');

        for (const plot of emptyPlots) {
            const result = await this.api.plant(plot.id, plantId);
            if (result.success) {
                count++;
                this.api.log(`土地${plot.id}种植成功`, 'success');
            }
            await this.sleep(500);
        }

        return { success: true, count };
    }

    /**
     * 获取可选花朵列表
     */
    async getFlowerList() {
        return await this.api.getFlowerList();
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = Garden;
