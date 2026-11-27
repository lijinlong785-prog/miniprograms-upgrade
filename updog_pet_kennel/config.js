// 云服务已开通：数据默认走云端（utils/cloud.js），读不到才退回 data/ 本地备份。
// 调试时想全程用本地数据，把 useCloud 改成 false 即可，不用改别的地方。
module.exports = {
  useCloud: true,
  shopName: 'UP唐犬舍'
}
