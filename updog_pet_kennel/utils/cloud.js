// 云服务客户端：整个小程序只初始化这一次，四个模块共用它
//
// 用的是官方小程序入口 @tencent-ai/workbuddy-cloud-sdk/miniprogram，
// 里面已经按固定顺序装好了 wx.request 版 fetch、存储、polyfill —— 不要自己拼，
// 也不要用根入口的 createWorkBuddyCloud 手接。
const publicConfig = require('./cloud-config.js')

let cloud = null
let initError = ''

try {
  const { createMiniProgramWorkBuddyCloud } = require('@tencent-ai/workbuddy-cloud-sdk/miniprogram')
  // 诊断助手：失败时在 vConsole 打一行 [WorkBuddy Cloud] request failed，不碰业务逻辑
  const { createDiagnosticWx } = require('./workbuddy-cloud-diagnostics')

  cloud = createMiniProgramWorkBuddyCloud({
    endpoint: publicConfig.endpoint,
    publishableKey: publicConfig.publishableKey,
    workBuddyOAuthClientId: publicConfig.workBuddyOAuthClientId,
    wx: createDiagnosticWx(wx)
  })
} catch (e) {
  // npm 依赖没打进去 / 旧基础库：不让整个小程序挂掉，数据层会自动用本地备份
  initError = (e && e.message) || String(e)
  console.warn('[云服务] 初始化失败，本次使用本地备份数据：' + initError)
}

module.exports = { cloud, initError, publicConfig }
