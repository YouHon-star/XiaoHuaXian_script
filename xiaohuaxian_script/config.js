/**
 * 小花仙自动化脚本配置文件
 * 使用前请根据实际情况修改配置
 */

module.exports = {
    // 游戏服务器配置
    server: {
        // 游戏域名
        gameUrl: 'http://hua.61.com/',
        // API接口基础地址（需抓包获取真实地址后填入）
        apiBase: 'http://hua.61.com/ajax/',
        // 所在服务器ID
        serverId: 1,
    },

    // 登录凭证（需要你提供）
    auth: {
        // 方式1: 使用Cookie（推荐）
        cookie: 'taomee-sdk-duid=pkO9FUsCx67E85KM5fVnKsn1WxZ8d3mp; TMACMAIN_V3=qhg802ipvcf68j90doqdnnmmln; TAOMEESDK_TOKEN_20250506005={"tokenString":"7d36b036a0d5975b916e41555cf29a9a","expireDat":1773256254361,"refreshTokenString":"8826df538d794aa588903f12b6c9db48","uid":723449072,"loginType":"sms"}',
        
        // 方式2: 使用米米号密码（如果支持的话）
        username: '',
        password: '',
    },

    // 家园配置
    garden: {
        // 要种植的花朵ID（留空则不自动种植）
        // 可通过 getFlowerList() 获取可用花朵ID
        plantFlowerId: '',
        // 种植土地数量（1-6）
        plotsToUse: 6,
    },

    // 花灵派对配置
    party: {
        // 每个任务目标次数
        targetCount: {
            giveLove: 20,
            clean: 20,
            water: 20,
        },
    },

    // 挂机配置
    timer: {
        // 需要挂机的分钟数
        requiredMinutes: 30,
    },

    // 运行配置
    run: {
        // 要执行的功能模块（可多选）
        // ['signin', 'garden', 'party', 'park', 'gift']
        modules: ['signin', 'garden', 'party'],
        
        // 是否启用30分钟后执行的功能
        enableDelayModules: true,
        
        // 请求间隔时间（毫秒）
        requestInterval: 1000,
        
        // 是否显示详细日志
        verbose: true,
    }
};
