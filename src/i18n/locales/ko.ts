import type { Dict } from '../types'

export const ko: Dict = {
  meta: {
    question: '지금 미국 증시가 열려 있을까요?',
    title: 'isusmarketopen · 내 시간대로 보는 미국 주식 거래 시간',
    description:
      '지금 미국 증시가 열려 있을까요? 23시간 거래의 야간 세션, 프리마켓, 정규장, 애프터마켓 시간을 내 시간대로 보여 주고 휴장일과 조기 폐장일도 알려 드립니다.',
  },
  session: { overnight: '야간 세션', pre: '프리마켓', regular: '정규장', post: '애프터마켓' },
  headline: {
    overnight: '야간 세션 거래 중',
    pre: '프리마켓 거래 중',
    regular: '미국 증시 개장 중',
    post: '애프터마켓 거래 중',
    closed: '미국 증시 휴장 중',
  },
  detail: {
    overnight:
      '지정가 주문만 가능하며 Nasdaq, NYSE Arca, Cboe EDGX, MEMX, 24X에서 거래됩니다. 아직 지원하지 않는 증권사가 많습니다.',
    pre: '시간외 거래입니다. 거래량이 적고 호가 차이가 큽니다.',
    regular: '미국 모든 거래소의 정규 거래 시간입니다.',
    post: '시간외 거래입니다. 거래량이 적고 호가 차이가 큽니다.',
  },
  closed: {
    pause: '야간 세션 시작 전 일일 휴지 시간입니다.',
    weekend: '주말 휴장입니다.',
    holiday: '{name} 휴장입니다.',
  },
  countdown: {
    opensIn: '{session} 시작까지',
    startsIn: '{session} 시작까지',
    stopsIn: '거래 중단까지',
    days: '{n}일',
  },
  when: '내 시간 {local} · 뉴욕 {ny}',
  timeline: { title: '나의 오늘', noTrading: '거래 없음', now: '지금' },
  holidayBreak: { label: '{name} 휴장까지', window: '내 시간 {stop}에 거래가 중단되고 {resume}에 재개됩니다.' },
  week: { title: '앞으로 7일' },
  schedule: { title: '다음 일정', yourTime: '내 시간', newYork: '뉴욕', earlyClose: '조기 폐장' },
  events: {
    title: '휴장일과 조기 폐장일',
    closed: '휴장',
    closesAt: '{time} 폐장',
    noOvernight: '전날 밤 야간 세션 없음',
  },
  holiday: {
    newYear: '새해 첫날',
    mlk: '마틴 루터 킹 주니어의 날',
    presidents: '대통령의 날',
    goodFriday: '성금요일',
    memorial: '메모리얼 데이',
    juneteenth: '준틴스',
    independence: '독립기념일',
    labor: '노동절',
    thanksgiving: '추수감사절',
    christmas: '크리스마스',
  },
  early: {
    independenceEve: '독립기념일 전날',
    thanksgivingFriday: '추수감사절 다음 날',
    christmasEve: '크리스마스이브',
  },
  shift: {
    earlier: '{date}부터 미국 증시 시간이 내 시계 기준으로 {amount} 빨라집니다.',
    later: '{date}부터 미국 증시 시간이 내 시계 기준으로 {amount} 늦어집니다.',
  },
  picker: {
    timeZone: '시간대',
    search: '도시 또는 지역 검색',
    empty: '시간대를 찾을 수 없습니다',
    device: '이 기기의 시간대 사용',
    language: '언어',
  },
  footer: {
    basis:
      '거래 시간은 NYSE Arca Rule 7.34-E와 Nasdaq Night Session을 따르며 2026년 12월 6일부터 적용됩니다. 뉴욕증권거래소 자체는 9:30~16:00 세션을 유지합니다.',
    disclaimer: '참고용 정보입니다. 거래 전에 증권사에서 확인하세요.',
    sources: '출처',
  },
}
