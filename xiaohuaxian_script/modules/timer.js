/**
 * 挂机时间检测模块
 * 用于检测挂机是否满30分钟
 */

const GameApi = require('../utils/gameApi');
const config = require('../config');

class Timer {
    constructor(api) {
        this.api = api;
        this.requiredMinutes = config.timer.requiredMinutes;
        this.startTime = null;
        this.isReady = false;
    }

    /**
     * 开始计时
     */
    start() {
        this.startTime = Date.now();
        this.api.log(`开始计时，需要挂机 ${this.requiredMinutes} 分钟`);
    }

    /**
     * 获取已挂机分钟数
     */
    async getElapsedMinutes() {
        if (!this.startTime) {
            // 尝试从服务器获取在线时间
            const status = await this.api.getOnlineTime();
            return status ? status.minutes : 0;
        }

        const elapsed = Date.now() - this.startTime;
        return Math.floor(elapsed / 60000);
    }

    /**
     * 检查是否已满30分钟
     */
    async check() {
        const minutes = await this.getElapsedMinutes();
        this.isReady = minutes >= this.requiredMinutes;
        
        this.api.log(`当前已挂机: ${minutes}/${this.requiredMinutes} 分钟`);

        return this.isReady;
    }

    /**
     * 等待满30分钟
     * @param {Function} callback - 每分钟回调，可用于显示进度
     */
    async waitUntilReady(callback = null) {
        if (this.isReady) {
            this.api.log('已达到挂机时间要求', 'success');
            return true;
        }

        this.api.log(`等待挂机满 ${this.requiredMinutes} 分钟...`);

        while (true) {
            const minutes = await this.getElapsedMinutes();
            
            if (callback) {
                callback(minutes);
            }

            if (minutes >= this.requiredMinutes) {
                this.isReady = true;
                this.api.log('已达到挂机时间要求!', 'success');
                return true;
            }

            // 每30秒检查一次
            await this.sleep(30000);
        }
    }

    /**
     * 异步等待（不阻塞）
     * @param {Function} onReady - 达到时间后的回调
     */
    waitAsync(onReady) {
        const check = async () => {
            const isReady = await this.check();
            if (isReady) {
                onReady();
            } else {
                setTimeout(check, 30000);
            }
        };
        check();
    }

    /**
     * 获取剩余需要等待的分钟数
     */
    async getRemainingMinutes() {
        const elapsed = await this.getElapsedMinutes();
        return Math.max(0, this.requiredMinutes - elapsed);
    }

    /**
     * 格式化剩余时间
     */
    async getRemainingTimeString() {
        const remaining = await this.getRemainingMinutes();
        const hours = Math.floor(remaining / 60);
        const mins = remaining % 60;
        
        if (hours > 0) {
            return `${hours}小时${mins}分钟`;
        }
        return `${mins}分钟`;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = Timer;
