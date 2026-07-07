/* 《404 旅馆：最后一次请求》— 文案与数据 */
/* 所有玩家可见文本集中在此，语感基调：短、冷、生活化、有余味 */

const CLUES = {
  entrance: {
    t: '隐藏入口 /hotel/lobby',
    d: '源代码的注释里有一行没写在页面上的地址：临时寄存 /hotel/lobby。'
  },
  register: {
    t: '登记簿：404 房仍在住',
    d: '最后一次访问是某天凌晨 02:17，日期那格被水渍泡烂了。页边小字：没退房，也没再回来。'
  },
  notice: {
    t: '员工须知',
    d: '403 房清扫需持员工卡。员工卡遗失，至 301 转寄室投递口申领补办。'
  },
  redirect: {
    t: '转址规则',
    d: '/home → /archive，/me → /guest。/room404 那一行是后来用红笔添的：→ /not-found。'
  },
  staffCard: {
    t: '员工卡 STAFF-0001',
    d: '卡在 /not-found 投递口里很多年了。读卡器还认它。'
  },
  date: {
    t: '日期：2019-03-14',
    d: '空相框背面用铅笔写的一行字，很轻。像是怕被人看见，又怕自己忘了。'
  },
  tape: {
    t: '备份磁带',
    d: '标签手写：2019-03-14 · 最后一次备份。500 房的机器也许读得动它。'
  },
  nickname: {
    t: '称呼：「树」',
    d: '一张冲印失败的照片，整张全黑。背面写着：给树。哪天见面给他。'
  },
  name: {
    t: '名字：陈树（chenshu）',
    d: '缓存里的身份：guest_404 = chenshu。这个名字被查询过 412 次，命中 0 次。'
  },
  power: {
    t: '404 房已供电',
    d: '走廊尽头，那盏灯亮了。门牌也亮了。'
  }
};

/* 500 房日志 —— 全部视图的噪声行 */
const LOG_NOISE = [
  '[INFO ] session 7f3a 已回收',
  '[INFO ] cache sweep：跳过（策略：never）',
  '[WARN ] room 200 空置 2,190 天',
  '[INFO ] room 301 转寄队列：3 封滞留',
  '[INFO ] heartbeat ok',
  '[WARN ] room 403 权限表自 2020-11-19 未更新',
  '[INFO ] 前台呼叫：今日 2 次，应答 0 次',
  '[INFO ] elevator.service：不存在',
  '[INFO ] heartbeat ok',
  '[ERROR] memory.restore failed',
  '[INFO ] 走廊灯 #4 报修中（多年）',
  '[INFO ] heartbeat ok',
  '[WARN ] message queue 高水位：412',
  '[INFO ] session 9c11 已回收',
  '[INFO ] 访客统计：本年 0',
  '[ERROR] guest.name undefined',
  '[INFO ] heartbeat ok',
  '[INFO ] cache sweep：跳过（策略：never）',
  '[WARN ] room 404 still occupied',
  '[INFO ] heartbeat ok',
  '[INFO ] 洗衣房排程：无衣物',
  '[ERROR] last_seen: null',
  '[INFO ] heartbeat ok',
  '[INFO ] 天气服务：窗外无数据',
  '[INFO ] session 33ab 已回收',
  '[WARN ] 时钟停在 02:17（不视为故障）',
  '[INFO ] heartbeat ok',
  '[ERROR] message queue overflow',
  '[INFO ] 报纸投递：已停刊',
  '[INFO ] heartbeat ok'
];

/* ERROR 筛选视图 —— 不含具体日期，日期必须来自磁带标签 */
const LOG_ERR = [
  '[ERROR] memory.restore failed（第 2,672 次）',
  '[ERROR] guest.name undefined',
  '[ERROR] last_seen: null',
  '[ERROR] message queue overflow — 412 条未送达',
  '[ERROR] restore aborted：缓存索引损坏',
  '[INFO ] 自动任务：每天 02:17 重试一次 restore。每天都失败。',
  '[HINT ] 修复索引需要一份离线备份（磁带）。'
];

/* WARN 筛选视图 */
const LOG_WARN = [
  '[WARN ] cached identity found: guest_404 = ▓▓▓▓▓▓（索引损坏，无法读取）',
  '[WARN ] room 404 still occupied',
  '[WARN ] /cache 从未执行清理 —— 空间足够，没有删除的理由。',
  '[WARN ] 检测到楼内活动。本条不是错误。'
];

/* 按日期检索成功后的结果块 */
const LOG_RESULT = [
  '== 2019-03-14 ==',
  '02:11 [INFO] guest_404 上线',
  '02:15 [INFO] index.html 已更新 · 标题：树的房间',
  '02:17 [INFO] guest_404 离线',
  '02:17 [WARN] 此后再无任何记录',
  '',
  '—— 读取磁带缓存 ——',
  '[OK  ] cached identity restored to index:',
  '       guest_404 = "chenshu"（陈树）',
  '[INFO] 关键词 "chenshu" 历史查询 412 次 · 命中 0 次',
  '[INFO] 手动恢复入口：Room 404 · 本地控制台',
  '[HINT] 恢复前，需先为 404 房供电。'
];

/* 404 房错误输入的轮换回应 */
const FAIL_LINES = [
  '0 results。',
  '请求超时。没有人响应。',
  '查无此人。但这次查询，已被记录。'
];

/* 结局恢复序列 */
const RESTORE_LINES = [
  'restoring guest_404 …',
  '',
  '├ 头像 ………… ok',
  '├ 主页 index.html ………… ok',
  '├ 相册（1 张 · 冲印失败）………… ok',
  '├ 聊天记录（最后一条 02:17）………… ok',
  '├ 未读消息 412 条 ………… ok',
  '└ 姓名：陈树 ………… ok',
  '',
  'restore complete.'
];
