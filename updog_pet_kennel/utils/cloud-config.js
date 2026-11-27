// 云服务公开配置
//
// 这几个值是开通云服务时平台下发的 publicConfig，只用于前端初始化：
//   · endpoint       本应用的数据网关，必须原样传，不能改、不能换域名
//   · publishableKey 只标识"是哪个应用"，本身不带任何权限，服务端还要求来源匹配
//   · workBuddyOAuthClientId  换 WorkBuddy 账号登录才用（本小程序没做登录，先留着）
//
// 换应用 / 重新开环境时，这里三个值要跟着换。真密钥、环境 ID 都在服务端，前端拿不到也不需要。
module.exports = {
  resourceId: 'wbcs_xba9OAETh60uJ2v6j4lEOH',
  endpoint: 'https://mp-api.app.workbuddy.host',
  oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey: 'wbpk_UurwlW4RsOkpvq6cCoP1xl_HAAFxACDc3vu4bQQg1omZ4E0d319pyn0',
  workBuddyOAuthClientId: 'cb_jq6QyEPkOkJXPcpz0JxS_wbapp_UurwlW4RsOkpvq6cCoP1xl'
}
