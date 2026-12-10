// ============================================
// 코스보스 문의 자동화 설정
// ============================================

// 홈페이지가 부르는 Apps Script 웹 앱 주소 (cosbos 계정의 "CoSBoS_홈페이지연동").
// 문의 일정 확인과 AI 상담(Claude)을 둘 다 이 주소로 보냅니다. 설치 방법: apps-script/README.md
// 비어 있으면 일정 확인 없이 예전처럼 그냥 접수하고, AI 상담은 "연결이 불안정" 안내만 합니다.
const COSBOS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwvPz0jTWDglVUPaj9neWTtvNm_pdVA02TkD7kVYhBCV6v5Z96DUZmlIJwA63XPK2Qm/exec';
const AVAILABILITY_URL = COSBOS_SCRIPT_URL;

// 일정 확인을 기다리는 최대 시간(밀리초). 넘으면 예전처럼 그냥 접수합니다.
const AVAILABILITY_TIMEOUT_MS = 15000;

// 카카오 JavaScript 키. 넣으면 예식장소 칸이 카카오 장소 검색으로 바뀌어, 실제 있는 장소를 골라야 제출됩니다.
// (카카오 개발자 사이트에서 앱을 만들고, JavaScript SDK 도메인에 홈페이지 주소를 등록해야 동작합니다)
// 비어 있으면 예전처럼 적은 그대로 받습니다.
const KAKAO_JS_KEY = 'bc85daae11963a4ced3be9c07a612b21';

// 계약서(Google Forms)
const CONTRACT_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSf-LWt9fFy1HFqq6UNKzWIIEt41rXUSuv_uirpNyAtHNqi8bg/viewform';

// 계약서 질문별 entry 번호 (계약서 '미리 채워진 링크 가져오기'로 확인, 2026-11-29).
// 문의 때 받은 값이 계약서에 미리 입력됩니다. 값이 없는 항목은 건너뜁니다.
// 계약서 질문을 새로 만들거나 지우면 번호가 바뀔 수 있으니 다시 확인합니다.
const CONTRACT_PREFILL = {
  name: 'entry.1248899857',        // 저희와 소통하실 분의 [ 성함 ]
  contact: 'entry.1585453143',     // 저희와 소통하실 분의 [ 핸드폰 번호 ]
  when: 'entry.2007801919',        // 예식을 올리시는 [ 일시 ] (날짜 + 시간)
  venue: 'entry.1432537651',       // [ 웨딩홀 이름 ]
  venueAddress: 'entry.14947969'   // [ 웨딩홀 주소 ] (카카오 장소 검색으로 고른 경우만)
};

// 예약 가능 여부 확인 + 문의기록 저장: { status: '가능' | '불가' | '확인 필요', logged: 시트에 남았으면 true }
// logged가 true면 문의 메일은 보내지 않습니다(2026-12-11부터). 실패하면 예전처럼 메일로 접수합니다.
// 주소가 없거나, 오류가 나거나, 시간이 오래 걸리면 '확인 필요'를 돌려줍니다.
// 시트 스크립트에 문자 설정이 돼 있으면, 이 확인과 함께 고객에게 안내 문자가 나갑니다.
// data: { date, time, name, venue, contact, product }
async function checkAvailability(data) {
  const unsure = { status: '확인 필요', logged: false };
  if (!AVAILABILITY_URL) return unsure;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AVAILABILITY_TIMEOUT_MS);
  try {
    // Apps Script는 text/plain으로 보내야 브라우저 사전 확인 없이 받습니다.
    const response = await fetch(AVAILABILITY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'availability',
        date: data.date,
        time: data.time,
        name: data.name,
        venue: data.venue,
        contact: data.contact,
        product: data.product || '',
        // 카카오 장소 검색으로 고른 경우에만 값이 있습니다 (촬영자 동선 계산용)
        venueAddress: data.venueAddress || '',
        venueX: data.venueX || '',
        venueY: data.venueY || ''
      }),
      signal: controller.signal
    });
    if (!response.ok) return unsure;
    const result = await response.json();
    const status = result.status === '가능' || result.status === '불가' ? result.status : '확인 필요';
    return { status, logged: result.logged === true };
  } catch (err) {
    return unsure;
  } finally {
    clearTimeout(timer);
  }
}

// 문의 내용이 미리 채워진 계약서 주소
function contractLink(data) {
  const values = Object.assign({}, data);
  if (data && data.date && data.time) values.when = `${data.date} ${data.time}`;   // 예: 2026-12-12 11:30
  const params = [];
  Object.keys(CONTRACT_PREFILL).forEach((key) => {
    const entry = CONTRACT_PREFILL[key];
    const value = values[key];
    if (entry && value) params.push(`${entry}=${encodeURIComponent(value).replace(/%20/g, '+')}`);
  });
  if (params.length === 0) return CONTRACT_FORM_URL;
  return `${CONTRACT_FORM_URL}?usp=pp_url&${params.join('&')}`;
}

if (typeof module !== 'undefined') {
  module.exports = { checkAvailability, contractLink };
}
