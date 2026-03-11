/**
 * 小花仙自动化脚本 - 主入口
 * 
 * 使用方式:
 *   node run.js --all           # 执行所有立即可用的功能
 *   node run.js signin         # 仅签到
 *   node run.js garden        # 仅家园
 *   node run.js party         # 仅花灵派对
 *   node run.js park          # 仅花仙乐园（需30分钟）
 *   node run.js gift          # 仅在线礼包（需30分钟）
 *   node run.js full          # 完整流程（包含30分钟等待）
 */

const config = require('./config');
const GameApi = require('./utils/gameApi');
const Signin = require('./modules/signin');
const Garden = require('./modules/garden');
const Party = require('./modules/party');
const Timer = require('./modules/timer');
const Park = require('./modules/park');
const Gift = require('./modules/gift');

// 解析命令行参数
const args = process.argv.slice(2);
const command = args[0] || '--all';

// 主类
class XiaoHuaXianBot {
    constructor() {
        this.api = new GameApi();
        this.modules = {
            signin: new Signin(this.api),
            garden: new Garden(this.api),
            party: new Party(this.api),
            timer: new Timer(this.api),
            park: new Park(this.api),
            gift: new Gift(this.api),
        };
    }

    /**
     * 检查登录状态
     */
    async checkLogin() {
        console.log('\n========================================');
        console.log('       小花仙自动化脚本启动');
        console.log('========================================\n');

        const result = await this.api.checkLogin();
        if (!result.success) {
            console.error('登录失败! 请检查Cookie配置是否正确');
            console.log('请在 config.js 中配置您的登录Cookie');
            process.exit(1);
        }

        console.log('登录成功!\n');
    }

    /**
     * 执行即时功能（不需要挂机30分钟）
     */
    async runInstantModules(modules) {
        console.log('\n========== 执行即时功能 ==========\n');

        if (modules.includes('signin')) {
            await this.modules.signin.run();
        }

        if (modules.includes('garden')) {
            await this.modules.garden.run();
        }

        if (modules.includes('party')) {
            await this.modules.party.run();
        }
    }

    /**
     * 执行延迟功能（需要挂机30分钟）
     */
    async runDelayModules(modules) {
        console.log('\n========== 开始挂机等待 ==========\n');
        
        const timer = this.modules.timer;
        timer.start();

        // 等待挂机满30分钟
        await timer.waitUntilReady((minutes) => {
            const remaining = 30 - minutes;
            console.log(`已挂机 ${minutes} 分钟, 还需 ${remaining} 分钟...`);
        });

        console.log('\n========== 挂机完成，开始执行延迟功能 ==========\n');

        if (modules.includes('park')) {
            await this.modules.park.run();
        }

        if (modules.includes('gift')) {
            await this.modules.gift.run();
        }
    }

    /**
     * 根据命令执行
     */
    async run() {
        // 检查登录
        await this.checkLogin();

        // 判断执行模式
        switch (command) {
            case 'signin':
                await this.modules.signin.run();
                break;

            case 'garden':
                await this.modules.garden.run();
                break;

            case 'party':
                await this.modules.party.run();
                break;

            case 'park':
                await this.modules.park.run();
                break;

            case 'gift':
                await this.modules.gift.run();
                break;

            case 'full':
                // 完整流程：即时功能 + 30分钟等待 + 延迟功能
                const instantModules = ['signin', 'garden', 'party'];
                await this.runInstantModules(instantModules);
                
                const delayModules = ['park', 'gift'];
                await this.runDelayModules(delayModules);
                break;

            case '--all':
            default:
                // 默认执行即时功能
                const defaultModules = config.run.modules || ['signin', 'garden', 'party'];
                await this.runInstantModules(defaultModules);

                // 如果启用延迟功能
                if (config.run.enableDelayModules) {
                    const delayModules2 = ['park', 'gift'];
                    await this.runDelayModules(delayModules2);
                }
                break;
        }

        console.log('\n========================================');
        console.log('       所有任务执行完成');
        console.log('========================================\n');
    }
}

// 启动
const bot = new XiaoHuaXianBot();
bot.run().catch(err => {
    console.error('脚本执行出错:', err);
    process.exit(1);
});
