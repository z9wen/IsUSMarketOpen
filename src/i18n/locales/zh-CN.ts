import type { Dict } from '../types'

export const zhCN: Dict = {
  meta: {
    question: '美股现在开盘了吗？',
    title: 'isusmarketopen · 美股交易时间，换算成你的时区',
    description:
      '美股现在开盘了吗？23 小时交易下的夜盘、盘前、盘中、盘后时间，自动换算成你所在的时区，并列出休市日与提前收盘日。',
  },
  session: { overnight: '夜盘', pre: '盘前', regular: '盘中', post: '盘后' },
  headline: {
    overnight: '夜盘交易中',
    pre: '盘前交易中',
    regular: '美股开盘中',
    post: '盘后交易中',
    closed: '美股休市中',
  },
  detail: {
    overnight: '仅接受限价单，在 Nasdaq、NYSE Arca、Cboe EDGX、MEMX 和 24X 交易。许多券商尚未开放。',
    pre: '延长时段，买卖盘较少，价差较大。',
    regular: '全美交易所的正常交易时段。',
    post: '延长时段，买卖盘较少，价差较大。',
  },
  closed: {
    pause: '夜盘开始前的每日暂停。',
    weekend: '周末休市。',
    holiday: '{name}休市。',
  },
  countdown: {
    opensIn: '距离{session}开始',
    startsIn: '距离{session}开始',
    stopsIn: '距离交易暂停',
    days: '{n} 天',
  },
  when: '你的时间 {local} · 纽约 {ny}',
  timeline: { title: '你的今天', noTrading: '无交易', now: '现在' },
  holidayBreak: { label: '距离{name}休市还有', window: '你的时间 {stop} 停止交易，{resume} 恢复。' },
  week: { title: '未来七天' },
  schedule: { title: '接下来', yourTime: '你的时间', newYork: '纽约', earlyClose: '提前收盘' },
  events: {
    title: '休市与提前收盘',
    closed: '休市',
    closesAt: '{time} 收盘',
    noOvernight: '前一晚没有夜盘',
  },
  holiday: {
    newYear: '元旦',
    mlk: '马丁·路德·金纪念日',
    presidents: '总统日',
    goodFriday: '耶稣受难日',
    memorial: '阵亡将士纪念日',
    juneteenth: '六月节',
    independence: '独立日',
    labor: '劳动节',
    thanksgiving: '感恩节',
    christmas: '圣诞节',
  },
  early: {
    independenceEve: '独立日前一天',
    thanksgivingFriday: '感恩节次日',
    christmasEve: '平安夜',
  },
  shift: {
    earlier: '{date} 起，美股各时段在你的时区提前 {amount}。',
    later: '{date} 起，美股各时段在你的时区推迟 {amount}。',
  },
  picker: {
    timeZone: '时区',
    search: '搜索城市或地区',
    empty: '找不到时区',
    device: '使用设备时区',
    language: '语言',
  },
  footer: {
    basis:
      '时段依据 NYSE Arca Rule 7.34-E 与 Nasdaq Night Session，自 2026 年 12 月 6 日起生效。纽约证券交易所本身仍维持 9:30 至 16:00 的交易时段。',
    disclaimer: '仅供参考，下单前请向你的券商确认。',
    sources: '资料来源',
  },
}
