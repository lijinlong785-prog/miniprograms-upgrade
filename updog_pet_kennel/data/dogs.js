// 犬只数据：一只一条，复制粘贴改字段即可
// UP唐犬舍主打三个品种：泰迪（玩具贵宾）/ 比熊 / 博美
//
// doses = 已打几针四联。列表上的"三针疫苗"标签按这个字段显示，
// 不够三针的会写"已打 2 针"——不能所有狗都挂三针，那是假话。
// 状态只有两种：'在售' / '已售'
module.exports = [
  {
    id: 't1',
    code: 'T-2026-0312',
    breed: '泰迪',
    sex: '公',
    born: '2026-08-12',
    age: '3 个月',
    weight: '2.1 kg',
    color: '浅棕',
    vaccine: '英特威四联：09-15 / 10-13 / 11-10',
    doses: 3,
    deworm: '拜宠清：09-20 / 10-20',
    parents: '父 T-2023-005 ｜ 母 T-2022-018',
    price: '3800–4800',
    status: '在售',
    why: '父母均为浅棕泰迪，本窝 4 只已出 2 只，同窝均价 4200。',
    cover: '/images/dog_teddy.png'
  },
  {
    id: 't2',
    code: 'T-2026-0313',
    breed: '泰迪',
    sex: '母',
    born: '2026-08-12',
    age: '3 个月',
    weight: '1.9 kg',
    color: '浅棕',
    vaccine: '英特威四联：09-15 / 10-13 / 11-10',
    doses: 3,
    deworm: '拜宠清：09-20 / 10-20',
    parents: '父 T-2023-005 ｜ 母 T-2022-018',
    price: '4200–5200',
    status: '在售',
    why: '同窝母犬，脸版圆、毛量足，适合做家庭伴侣犬。',
    cover: '/images/dog_teddy.png'
  },
  {
    id: 'b1',
    code: 'B-2026-0901',
    breed: '比熊',
    sex: '公',
    born: '2026-09-01',
    age: '2 个月',
    weight: '1.6 kg',
    color: '白色',
    vaccine: '英特威四联：09-28 / 10-26（第三针 11-24 待打）',
    doses: 2,
    deworm: '拜宠清：10-05 / 11-02',
    parents: '父 B-2023-011 ｜ 母 B-2022-007',
    price: '4200–5200',
    status: '在售',
    why: '纯白比熊，棉花糖脸，眼睛黑且圆，性格亲人。',
    cover: '/images/dog_bichon.png'
  },
  {
    id: 'p1',
    code: 'P-2026-0918',
    breed: '博美',
    sex: '母',
    born: '2026-09-18',
    age: '2 个月',
    weight: '1.3 kg',
    color: '白色',
    vaccine: '英特威四联：10-15 / 11-12（第三针待打）',
    doses: 2,
    deworm: '拜宠清：10-22',
    parents: '父 P-2023-002 ｜ 母 P-2022-009',
    price: '5500–6800',
    status: '在售',
    why: '白博美，狐系脸、立耳，毛色纯白无杂，成年约 2.5 kg。',
    cover: '/images/dog_pomeranian.png'
  },
  {
    id: 't3',
    code: 'T-2025-1120',
    breed: '泰迪',
    sex: '公',
    born: '2025-11-20',
    // 以前这里写的是"已售"，塞在月龄字段里，详情页会显示"出生日期 2025-11-20（已售）"
    age: '11 个月',
    weight: '4.2 kg',
    color: '浅棕',
    vaccine: '已完成三针',
    doses: 3,
    deworm: '已按月驱虫',
    parents: '父 T-2023-005 ｜ 母 T-2022-012',
    // 已售的不标价，价格字段留着只是留档
    price: '—',
    status: '已售',
    soldAt: '2026 年 1 月',
    // 以前写"回访照片见关于我们"——关于页根本没有照片，这是空承诺
    why: '2026 年 1 月由乐山市中区一位客户接走。想参考这一窝长大后的体型，可以来看它的父犬 T-2023-005，还在舍里。',
    cover: '/images/dog_teddy.png'
  }
]
