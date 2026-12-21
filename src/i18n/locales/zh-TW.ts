import type { Dict } from '../types'

export const zhTW: Dict = {
  meta: {
    question: '美股現在開盤了嗎？',
    title: 'isusmarketopen · 美股交易時間，換算成你的時區',
    description:
      '美股現在開盤了嗎？23 小時交易下的夜盤、盤前、盤中、盤後時間，自動換算成你所在的時區，並列出休市日與提前收盤日。',
  },
  session: { overnight: '夜盤', pre: '盤前', regular: '盤中', post: '盤後' },
  headline: {
    overnight: '夜盤交易中',
    pre: '盤前交易中',
    regular: '美股開盤中',
    post: '盤後交易中',
    closed: '美股休市中',
  },
  detail: {
    overnight: '僅接受限價單，在 Nasdaq、NYSE Arca、Cboe EDGX、MEMX 與 24X 交易。許多券商尚未開放。',
    pre: '延長時段，買賣盤較少，價差較大。',
    regular: '全美交易所的正常交易時段。',
    post: '延長時段，買賣盤較少，價差較大。',
  },
  closed: {
    pause: '夜盤開始前的每日暫停。',
    weekend: '週末休市。',
    holiday: '{name}休市。',
  },
  countdown: {
    opensIn: '距離{session}開始',
    startsIn: '距離{session}開始',
    stopsIn: '距離交易暫停',
    days: '{n} 天',
  },
  when: '你的時間 {local} · 紐約 {ny}',
  timeline: { title: '你的今天', noTrading: '無交易', now: '現在' },
  holidayBreak: { label: '距離{name}休市還有', window: '你的時間 {stop} 停止交易，{resume} 恢復。' },
  week: { title: '未來七天' },
  schedule: { title: '接下來', yourTime: '你的時間', newYork: '紐約', earlyClose: '提前收盤' },
  events: {
    title: '休市與提前收盤',
    closed: '休市',
    closesAt: '{time} 收盤',
    noOvernight: '前一晚沒有夜盤',
  },
  holiday: {
    newYear: '元旦',
    mlk: '馬丁路德金恩紀念日',
    presidents: '總統日',
    goodFriday: '耶穌受難日',
    memorial: '陣亡將士紀念日',
    juneteenth: '六月節',
    independence: '獨立日',
    labor: '勞動節',
    thanksgiving: '感恩節',
    christmas: '聖誕節',
  },
  early: {
    independenceEve: '獨立日前一天',
    thanksgivingFriday: '感恩節翌日',
    christmasEve: '平安夜',
  },
  shift: {
    earlier: '{date} 起，美股各時段在你的時區提前 {amount}。',
    later: '{date} 起，美股各時段在你的時區延後 {amount}。',
  },
  picker: {
    timeZone: '時區',
    search: '搜尋城市或地區',
    empty: '找不到時區',
    device: '使用裝置時區',
    language: '語言',
  },
  footer: {
    basis:
      '時段依據 NYSE Arca Rule 7.34-E 與 Nasdaq Night Session，自 2026 年 12 月 6 日起生效。紐約證券交易所本身仍維持 9:30 至 16:00 的交易時段。',
    disclaimer: '僅供參考，下單前請向你的券商確認。',
    sources: '資料來源',
  },
}
