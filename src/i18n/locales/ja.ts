import type { Dict } from '../types'

export const ja: Dict = {
  meta: {
    question: '米国株式市場はいま開いている？',
    title: 'isusmarketopen · 米国株の取引時間をあなたのタイムゾーンで',
    description:
      '米国株式市場はいま開いている？23時間取引のナイトセッション、プレマーケット、通常取引、アフターマーケットの時間をあなたのタイムゾーンで表示。休場日と短縮取引日も確認できます。',
  },
  session: { overnight: 'ナイトセッション', pre: 'プレマーケット', regular: '通常取引', post: 'アフターマーケット' },
  headline: {
    overnight: 'ナイトセッション取引中',
    pre: 'プレマーケット取引中',
    regular: '米国市場は取引中',
    post: 'アフターマーケット取引中',
    closed: '米国市場は休場中',
  },
  detail: {
    overnight:
      '指値注文のみ。Nasdaq、NYSE Arca、Cboe EDGX、MEMX、24X で取引されます。未対応の証券会社も多くあります。',
    pre: '時間外取引。売買が少なく、スプレッドが広がりやすい時間帯です。',
    regular: '全米の取引所で通常取引が行われています。',
    post: '時間外取引。売買が少なく、スプレッドが広がりやすい時間帯です。',
  },
  closed: {
    pause: 'ナイトセッション開始前の休止時間です。',
    weekend: '週末のため休場です。',
    holiday: '{name}のため休場です。',
  },
  countdown: {
    opensIn: '{session}開始まで',
    startsIn: '{session}開始まで',
    stopsIn: '取引休止まで',
    days: '{n}日',
  },
  when: '現地時間 {local} · ニューヨーク {ny}',
  timeline: { title: 'あなたの今日', noTrading: '取引なし', now: '現在' },
  holidayBreak: { label: '{name}の休場まで', window: '現地時間 {stop} に取引終了、{resume} に再開します。' },
  week: { title: '今後7日間' },
  schedule: { title: 'これからの予定', yourTime: '現地時間', newYork: 'ニューヨーク', earlyClose: '短縮取引' },
  events: {
    title: '休場日と短縮取引日',
    closed: '休場',
    closesAt: '{time} 終了',
    noOvernight: '前夜のナイトセッションはありません',
  },
  holiday: {
    newYear: '元日',
    mlk: 'キング牧師記念日',
    presidents: '大統領の日',
    goodFriday: '聖金曜日',
    memorial: '戦没将兵追悼記念日',
    juneteenth: 'ジューンティーンス',
    independence: '独立記念日',
    labor: 'レイバーデー',
    thanksgiving: '感謝祭',
    christmas: 'クリスマス',
  },
  early: {
    independenceEve: '独立記念日の前日',
    thanksgivingFriday: '感謝祭の翌日',
    christmasEve: 'クリスマスイブ',
  },
  shift: {
    earlier: '{date}から、米国市場の各時間帯があなたの時計で{amount}早くなります。',
    later: '{date}から、米国市場の各時間帯があなたの時計で{amount}遅くなります。',
  },
  picker: {
    timeZone: 'タイムゾーン',
    search: '都市または地域を検索',
    empty: 'タイムゾーンが見つかりません',
    device: 'この端末のタイムゾーンを使う',
    language: '言語',
  },
  footer: {
    basis:
      '取引時間は NYSE Arca Rule 7.34-E と Nasdaq Night Session に基づきます（2026年12月6日より適用）。ニューヨーク証券取引所本体は 9:30〜16:00 のままです。',
    disclaimer: '参考情報です。取引の前に証券会社でご確認ください。',
    sources: '出典',
  },
}
