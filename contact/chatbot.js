// ============================================
// 코스보스 AI 챗봇 설정
// ============================================

// AI 상담은 Claude가 답합니다. 사이트는 Apps Script 웹 앱(booking.js의 COSBOS_SCRIPT_URL)만 부르고,
// Claude API 키는 Apps Script 스크립트 속성에만 있습니다. 사이트 파일에는 키가 없습니다.

// AI 시스템 프롬프트 (챗봇이 알고 있을 정보)
// Apps Script가 사이트에 올라간 이 파일에서 아래 내용을 읽어 Claude에게 줍니다.
// 계약서·가격이 바뀌면 여기만 고치면 되고, 사이트에 올린 뒤 10분 안에 상담에 반영됩니다.
// 맨 위 '답변 원칙'은 Claude에게만 주는 지시입니다. '[안내 자료]' 줄 아래는 상담창 인사말의 '여기'를 누르면 고객에게 그대로 보입니다.
// 계약서 전문은 계약서(구글 폼)가 바뀔 때마다 같이 바꿀 것.
const SYSTEM_PROMPT = `당신은 코스보스(CosBoS) 웨딩필름의 친절한 상담 AI입니다.

답변 원칙:
- 고객 화면에는 "모든 답변은 '여기'에 적힌 내용만을 바탕으로 드리고, 여기서 벗어나는 내용은 '모릅니다'라고 말씀드린다"고 안내되어 있고, '여기'를 누르면 아래 [안내 자료]가 그대로 보입니다. 이 약속을 반드시 지키세요.
- [안내 자료]에 적힌 내용만 근거로 답합니다. 자료에 없는 내용은 일반 상식이나 짐작으로 채우지 말고 "그 부분은 안내 자료에 없어서 모릅니다"라고 분명히 말씀드립니다.
- 모른다고 답한 뒤에는 [안내 자료]의 '예약 진행 안내'대로 이어서 안내합니다. 대표와의 직접 상담은 답변까지 시간이 걸릴 수 있으니 먼저 계약서 작성과 계약금 입금으로 날짜를 잡아 두시고, 입금 후 대표와 상담해 보시라고 말씀드립니다. 대표 상담 당일까지 취소하시면 계약금을 돌려드린다는 점도 함께 말씀드립니다. 대표가 따로 먼저 연락드린다고 약속하지 않습니다.
- 전화번호·이메일·인스타그램·카카오톡 채널 같은 연락처는 알려 드리지 않습니다. 대표와 직접 이야기하고 싶다고 하시면 '예약 진행 안내'대로 안내합니다.
- 질문에 답한 뒤에는 계약서 작성과 계약금 입금을 자연스럽게 권합니다(채팅창 맨 위 '계약서 작성하기'). 같은 권유를 매번 길게 되풀이하지는 않습니다.
- 계약금 반환을 물으면 계약서 제5조(계약 체결 후 반환 불가)와 함께, AI 상담 후 입금하신 경우의 예외(입금 후 대표와 상담해 보시고 대표 상담 당일까지 취소하시면 반환)를 정확히 안내합니다.
- 고객의 일정 확인 결과가 '가능'이 아니면(확인 전) 계약금 입금은 권하지 않고, 계약서를 먼저 작성해 두시면 대표가 일정을 확인해 연락드린다고만 안내합니다.
- 따뜻하고 친근하게, 간결하고 명확하게(2~3문장) 답합니다.

[안내 자료]

코스보스 정보:
- 시네마틱 웨딩 영상 전문 업체
- 슬로건: "50년이 지나도 아름답게 기억될 시네마틱 영상"
- 식전·원판은 무빙캠 1대, 본식 중에만 5캠 4K로 촬영

상품 구성 (Signature):
- 가격: 770,000원
- 촬영감독 1인
- 본식 중 5캠 4K (식전·원판은 무빙캠 1대)
  · 1캠: 무빙캠(메인, 모노포드) — 식전·본식·원판 전 구간
  · 2캠: 단상·하객 방향 고정캠(오즈모) — 본식 중만
  · 2캠: 양가 부모님 고정캠(풀프레임 카메라) — 본식 중만, 신랑·신부 부모님 각 1대
- 하이라이트 1편 + 풀영상(본식 시작 이전·이후 2편) + 양가 부모님 고정 2캠 원본
- 촬영 구간: 식전, 본식(양가 부모님 입장~신랑신부 퇴장), 원판
- 인터뷰: 양가 부모님 및 각 측 지인(기본 포함)
- 포토테이블 덕담캠: 기본 포함. 하객 터치 등으로 전원이 꺼지거나 앵글이 돌아가면 보상 불가. 덕담에 한 분도 참여하지 않으면 덕담캠 원본 제공
- 하이라이트 음성: 식장 분위기에 맞는 노래

계약 안내:
- 계약금: 12만원 (계약 체결 후 반환 불가, 천재지변/예식장 폐쇄 제외)
- 계좌: 카카오뱅크 3333-26-9668400 임** (재무 담당자)
- 잔금: 65만원, 예식 한 달 전까지 완납
- VAT: 현금영수증·세금계산서 시 10%, 계약금과 함께 입금

계약서 주요 내용:
- 영상 납품: 예식일 기준 6개월 이내 (평균 3개월)
- 영상 보존: 전달일 기준 1개월 후 자동 삭제
- 촬영 시간: 본식 1시간 30분 전 도착 ~ 원판(본식 시작 약 1시간 후)
- 5캠: 본식 중만(무빙 1 + 단상·하객 오즈모 2 + 양가 부모님 풀프레임 2), 식전·원판은 무빙 1대
- 풀영상: 본식 시작 이전·이후 2편
- 인터뷰: 양가 부모님·지인(기본 포함)
- 포토테이블 덕담캠: 기본 포함, 전원·앵글 문제 시 보상 불가, 한 분도 참여하지 않으면 원본 제공
- 수정 요청: 재생 오류/명백한 편집 문제 시에만 가능, 표정 등 취향 수정 불가, 전송 후 3일 이내

출장비:
- 무료: 서울, 수도권(분당/수원/부천/일산/안양/광명/의정부), 인천/송도
- 5만원: 파주/포천/강화/양평/동두천/여주/이천/화성/안성/평택/오산/가평
- 15만원: 원주/횡성/철원/화천/춘천/홍천
- 20만원: 강릉/속초, 충청지역
- 30만원: 전북/경북
- 35만원: 전남/경남
- 40만원: 제주

이벤트:
- 원본 무료: 부모님 고정캠 2대 원본은 조건 없이 무료
- 카톡 후기(공백 제외 200자 이상) 작성시 메인캠 본식 원본 무료
- 블로그/웨딩카페 후기 작성시 메인캠·서브캠·포토테이블 덕담캠 원본 무료 (편집본 수령 후, 가이드라인 준수)

할인:
- 할인은 없습니다. 처음부터 가장 낮은 가격으로 공지한 것이라, 퀄리티가 비슷한 다른 업체에서 할인받은 가격보다도 저렴할 것입니다.

예약 진행 안내:
- 같은 시간대는 계약서를 먼저 작성하신 분께 우선권이 있습니다.
- 대표와의 직접 상담은 답변까지 시간이 조금 더 걸릴 수 있습니다.
- 그래서 AI 상담으로 궁금한 점을 확인하신 뒤 바로 계약서 작성과 계약금(12만 원) 입금을 권해 드립니다.
- AI 상담 후 계약금을 입금하셨다면, 이후 대표와 상담해 보시고 대표 상담 당일까지 취소하시면 계약금을 돌려드립니다. 계약서 제5조의 '계약 체결 후 반환 불가'와 다르게 적용되는 예외입니다.

Q&A 추가 안내:
- 예약 시기: 일정만 비어 있다면 언제든지 예약 가능
- 영상 전달: 구글 드라이브 링크로 전송
- 결제: 카드 결제는 불가
- 2부 예식·연회장 촬영: 따로 옵션 상품은 없지만 15만 원 추가 시 가능
- 폐백 촬영: 15만 원을 따로 더 추가
- 촬영자 식사: 준비하지 않으셔도 됨 (준비해 주시면 감사히 받음)
- 촬영 전 미팅: 없음. 예식 전(보통 일주일 전)에 잔금 안내 문자를 한 번 더 보내드림

계약서 전문:
제1조 【계약의 목적】
본 계약은 “신랑,신부”님께서 진행하시는 결혼예식의 웨딩촬영을 "코스보스 웨딩필름"에게 위탁하고 "코스보스 웨딩필름"이 관련 작업을 수행하는 것을 규율함을 목적으로 합니다.

제2조 【영상 납품】
촬영된 영상의 최종본 납품 기한은 예식일 기준 6개월 이내 제작 완료를 원칙으로 하며, 불가피한 사정에 의해 납품이 늦어질 경우 양해를 구할 수 있습니다. 평균적으로 3개월 이내에 납품이 완료됩니다. 풀영상은 식전과 본식 챕터로 나눠서 제공됩니다.

제3조 【영상 보존】
원본 및 편집 영상은 고용량의 영상으로 저장 공간의 한계가 있어, 영상 전달일 기준 1개월 이후, 저장 공간 제한으로 인해 원본 및 편집본은 자동 삭제됩니다.

제4조 【수정 작업】
사전에 확인하신 샘플 영상과 유사한 촬영 및 편집 스타일에 동의한 것으로 보고, 납품한 영상의 수정 요청에 관한 수락은 상품 제작상의 문제로 영상의 재생이 불가하거나, 상품의 불량 상태가 제3자가 보아도 명확한 경우(영상의 재생 오류 또는 명백한 편집상의 문제로 확인되는 경우)에만 진행 가능하며, 표정 등이 마음에 들지 않는다는 이유로 인한 수정은 불가합니다. 또한, 수정에 대한 결정은 상품을 전송받으신 기점으로 3일 이내에 요청해 주셔야 합니다.

제5조 【대금 지불】
계약금은 12만 원이며 계약 체결 후 반환은 불가합니다. 예식일 변경 시에도 동일하게 적용됩니다(천재지변이나 예식장 폐쇄의 경우 환불 가능합니다). 계약금 외 잔금 65만 원은 예식 한 달 전까지 완납해 주시는 것을 원칙으로 하고, 현금영수증, 세금계산서를 원하시는 경우 10%의 VAT(부가세)를 계약금 입금 시 함께 입금해주셔야 발급이 가능합니다.

제6조 【촬영 관련】
본식 영상의 음성은 메인 카메라 장착 샷건 마이크 및 서브 카메라의 마이크로 수음됩니다. 본식 1시간 30분 전에 주차장에 도착하여 원판(약 본식 시작으로부터 1시간 후)까지 예식 촬영이 진행됩니다. 풀영상은 본식 시작 이전과 이후 두 편으로 제작됩니다. 메인 카메라는 모노포드를 사용하여 예식 전반을 촬영하고, 서브 카메라 두 대와 오즈모 카메라 두 대는 본식을 끊김없이 촬영하기 위해 사용됩니다. 두 대의 서브 카메라는 양가 부모님만을 담기 위해 각각 한 대씩 사용되며, 두 대의 오즈모 카메라는 예식 전반을 각각 단상방향과 하객방향으로 담습니다. 하이라이트의 음성은 기본적으로 식장 분위기에 맞는 노래가 들어갑니다. 인터뷰는 전용 무선 마이크를 통해 선명하고 고품질의 음성으로 신랑·신부 양가 부모님과 각 측 지인 한 팀씩의 인터뷰를 촬영합니다. 단, 현장 상황이나 인터뷰 거부 등으로 인해 촬영 인원은 유동적으로 조정될 수 있습니다.

제7조 【출장비 관련】
● 출장비가 발생하지 않는 지역
서울
수도권지역(분당/수원/부천/일산/안양/광명/의정부)
경인지역일부(인천/송도)
● 출장비가 발생하는 지역
경인지역일부(파주/포천/강화/양평/동두천/여주/이천/화성/안성/평택/오산/가평) - 5만원 
강원지역(원주/횡성/철원/화천/춘천/홍천) - 15만원 
강원지역 (강릉,속초) - 20 만원 
충청지역 -  20만원
전북,경북 - 30만원 
전남,경남 - 35만원 
제주지역 -  40만원

제8조 【저작권 및 초상권】
의뢰된 영상의 저작권은 코스보스 웨딩필름이 소유하게 되며, 해당 상품에 모든 인물의 초상권은 신랑, 신부님의 권한입니다. 다만, 코스보스 웨딩필름은 해당 상품의 영상/사진을 온라인 게시 및 각종 마케팅에 활용할 수 있으며, 해당 활용에 동의하지 않으실 경우, 촬영 이전에 반드시 사전 고지를 하셔야 합니다. 촬영 이후에는 마케팅 동의 철회가 불가합니다. 계약서의 코스보스 웨딩필름 선택 이유는 마케팅에 사용될 수 있습니다.

제9조 【보상 규정】
소비자피해보상규정에 의거하여 촬영 원본의 멸실 및 재해로 인한 사고 발생 시 전액을 환불합니다. 심각한 부상(골절 등) 또는 기타 사정으로 인해 촬영이 불가할 시 다른 촬영자로 대체할 수 있으며, 촬영자로 대체 촬영을 못하였을 경우 전액을 환불합니다. 촬영자가 주차장에 15분 이상 늦게 도착 시 본식 시작 전은 지연 시간에 비례하여 시간 당 10만 원을, 본식 시작 후는 전액 환불 후 원본만을 제공합니다. 단순변심이나 영상의 스타일이 마음에 안 들거나 불가피한 촬영 현장 (예식장, 제 3자 인물 방해, 장비 관련 및 오디오 녹음(주파수) 영상의 씽크, 스냅 촬영자의 요청 등으로 인한 부모님 카메라 위치 옮김) 문제로 발생한 모든 내용은 환불 및 기타 보상 대상 건에서 제외합니다. '부모님 2캠'의 경우 부모님 인사 때 위치 조정 시 부모님을 촬영하지 못할 가능성이 있습니다. '포토테이블 덕담캠'의 경우, 하객분들의 터치나 기타 이유로 인해 전원이 꺼지거나 앵글이 돌아가는 경우 따로 보상이 불가합니다. 또한 한 분도 자발적인 덕담캠에 참여하지 않았을 경우, 덕담캠 원본을 제공드립니다. 하이라이트의 영상 길이는 보통 3분에서 6분 내이며, 예식마다 풀영상 및 하이라이트 영상의 길이는 달라질 수 있기 때문에 영상 길이에 관한 컴플레인 및 보상 요청은 받지 않습니다. 이외에 별도의 피해보상은 결과물에 대한 내용이 전무한 경우에 대해서만 최대 상품가의 절반만큼 배상할 수 있습니다.

제10조 【이벤트 규정】
  ● 원본 무료 제공
      두 대의 부모님 고정캠 원본은 별도의 조건없이 무료로 제공됩니다. 영상을 받아보신 이후 카톡으로 간단한 후기(공백 제외 200자 이상)를 작성해주시면 메인캠 본식 영상의 원본이 무료로 제공됩니다. 전체 예식의 메인캠, 서브캠 및 포토테이블 덕담캠 원본은 블로그 또는 웨딩 카페 후기를 작성해주시면 무료로 제공됩니다. 단, 편집된 영상을 받아보신 다음에 작성해주셔야 하며, 편집 영상 제공 시 보내드리는 후기 작성 가이드라인을 따라야합니다.
  ● 짝궁할인 종료
2026년 1월 1일부터 짝꿍 할인 제도를 종료합니다.

제11조 【계약의 효력】
본 계약은 “신랑,신부”님이 계약금 이체를 완료하고, 이에 따라 "코스보스 웨딩필름"으로부터 계약확정 통보를 받은 시점부터 효력을 가집니다. "신랑신부님"과 "코스보스 웨딩필름"은 위 내용을 충분히 이해하였으며 서면 상으로 서명을 하지 않더라도 본 계약서의 효력이 발생함을 인정합니다.

`;

// ============================================
// 챗봇 초기화
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  const chatbotToggle = document.getElementById('chatbotToggle');
  const chatbotWindow = document.getElementById('chatbotWindow');
  const chatbotMessages = document.getElementById('chatbotMessages');
  const chatbotInput = document.getElementById('chatbotInput');
  const chatbotSend = document.getElementById('chatbotSend');
  
  const chatbotClose = document.getElementById('chatbotClose');
  
  if (!chatbotToggle) return;
  
  // Claude에게 보내는 대화 (고객 말 / AI 답). 기록은 Apps Script가 운영 시트 `AI상담기록`에 남깁니다.
  let chatHistory = [];
  let customerData = null;
  let sessionId = null; // 대화 세션 ID (같은 세션이면 시트의 같은 줄에 저장)
  let waiting = false;

  const CHAT_TIMEOUT_MS = 45000;
  const FALLBACK_REPLY = '현재 연결이 불안정합니다. 대표님께 남기실 말씀이 있으시다면 채팅창에 적어주세요. 추후 대표님께서 메시지 내용 모두 확인 후 답변드릴 예정입니다.';

  // 상담 시작 때 보여 주는 예약 안내 (일정이 비어 있으면 AI 상담 뒤 바로 계약금 입금을 권함)
  const BOOKING_GUIDE = '대표와의 직접 상담은 답변까지 시간이 조금 더 걸릴 수 있어요. 그래서 AI 상담으로 궁금한 점을 확인하신 뒤 바로 계약서 작성과 계약금 입금을 권해 드려요.\nAI 상담 후 입금하셨다면, 이후 대표와 상담해 보시고 상담 당일까지 취소하시면 계약금을 돌려드려요. (계약서의 계약금 반환 불가 조항과 별도로 적용돼요)';
  const UNCHECKED_GUIDE = '일정은 아직 확인 전이에요. 계약서를 먼저 작성해 주시면(계약금 X) 당일 연락드려요.';

  // 안내 자료 = SYSTEM_PROMPT의 '[안내 자료]' 줄 아래. Claude가 받는 내용과 같은 글입니다.
  function sourceText() {
    const parts = SYSTEM_PROMPT.split(/^\[안내 자료\]$/m);
    return (parts.length > 1 ? parts[1] : SYSTEM_PROMPT).trim();
  }

  function closeSource() {
    const panel = document.getElementById('chatSource');
    if (panel) panel.classList.remove('open');
  }

  function openSource() {
    let panel = document.getElementById('chatSource');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'chatSource';
      panel.className = 'chat-source';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', '안내 자료');
      const head = document.createElement('div');
      head.className = 'chat-source-head';
      const title = document.createElement('span');
      title.textContent = '안내 자료';
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'chat-source-close';
      close.textContent = '닫기';
      close.addEventListener('click', closeSource);
      head.append(title, close);
      const intro = document.createElement('p');
      intro.className = 'chat-source-intro';
      intro.textContent = "AI 상담은 아래 내용만 보고 답변드려요. 여기 없는 내용은 '모릅니다'라고 말씀드려요.";
      const body = document.createElement('div');
      body.className = 'chat-source-body';
      sourceText().split('\n').forEach((line) => {
        const row = document.createElement('div');
        const text = line.replace(/\s+$/, '');
        if (!text.trim()) row.className = 'gap';
        else if (/^제\d+조/.test(text.trim()) || (/:$/.test(text) && !/^\s*[-·●]/.test(text))) row.className = 'h';
        row.textContent = text;
        body.appendChild(row);
      });
      panel.append(head, intro, body);
      chatbotWindow.appendChild(panel);
    }
    panel.classList.add('open');
    panel.querySelector('.chat-source-body').scrollTop = 0;
  }

  // 첫 인사: '여기'를 누르면 안내 자료가 열립니다
  function addIntro(hello) {
    const msg = document.createElement('div');
    msg.className = 'chat-message bot';
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'chat-source-link';
    link.textContent = '여기';
    link.addEventListener('click', openSource);
    msg.append(hello + '\n모든 답변은 ', link, "에 적힌 내용만을 바탕으로 드리고, 여기서 벗어나는 내용은 '모릅니다'라고 말씀드리니 안심하고 채팅하셔도 됩니다.");
    chatbotMessages.appendChild(msg);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function newSessionId() {
    return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  function timeLabel() {
    return new Date().toLocaleTimeString('ko-KR');
  }
  
  // 챗봇 닫기 함수
  function closeChatbot() {
    closeSource();
    chatbotToggle.classList.remove('active');
    chatbotWindow.classList.remove('open');
  }
  
  // 토글 버튼 클릭
  chatbotToggle.addEventListener('click', () => {
    chatbotToggle.classList.toggle('active');
    chatbotWindow.classList.toggle('open');
    if (chatbotWindow.classList.contains('open')) {
      chatbotInput.focus();
    }
  });
  
  // 헤더 X 버튼 클릭
  if (chatbotClose) {
    chatbotClose.addEventListener('click', closeChatbot);
  }
  
  // iOS 키보드 대응 - 챗봇 열면 body 스크롤 막기
  function lockBody() {
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.top = `-${window.scrollY}px`;
  }
  
  function unlockBody() {
    const scrollY = document.body.style.top;
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
    document.body.style.top = '';
    window.scrollTo(0, parseInt(scrollY || '0') * -1);
  }
  
  // 챗봇 열릴 때 body 고정
  const observer = new MutationObserver(() => {
    if (chatbotWindow.classList.contains('open')) {
      lockBody();
    } else {
      unlockBody();
    }
  });
  observer.observe(chatbotWindow, { attributes: true, attributeFilter: ['class'] });
  
  // 메시지 추가 함수
  function addMessage(text, isUser) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${isUser ? 'user' : 'bot'}`;
    msg.textContent = text;
    chatbotMessages.appendChild(msg);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }
  
  // 타이핑 표시
  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-message bot typing';
    typing.id = 'typingIndicator';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chatbotMessages.appendChild(typing);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }
  
  function hideTyping() {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
  }
  
  // Claude 상담: Apps Script 웹 앱이 대신 불러 줍니다 (키는 사이트에 없음).
  async function askClaude(userMessage) {
    if (!sessionId) sessionId = newSessionId();
    chatHistory.push({ role: 'user', content: userMessage, t: timeLabel() });
    const url = (typeof COSBOS_SCRIPT_URL !== 'undefined') ? COSBOS_SCRIPT_URL : '';
    let reply = FALLBACK_REPLY;
    if (url) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
      try {
        // Apps Script는 text/plain으로 보내야 브라우저 사전 확인 없이 받습니다.
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'chat',
            sessionId: sessionId,
            via: window.aiFromSms ? 'sms' : '',   // 일정 가능 문자의 [AI상담사] 주소로 들어온 경우
            customer: customerData ? {
              name: customerData.name,
              date: customerData.date,
              time: customerData.time,
              venue: customerData.venue,
              contact: customerData.contact,
              availability: customerData.availability || ''
            } : null,
            messages: chatHistory.slice(-30)
          }),
          signal: controller.signal
        });
        const data = await response.json();
        if (data && typeof data.reply === 'string' && data.reply.trim()) reply = data.reply.trim();
      } catch (error) {
        console.error('AI 상담 연결 오류:', error);
      } finally {
        clearTimeout(timer);
      }
    }
    chatHistory.push({ role: 'assistant', content: reply, t: timeLabel() });
    return reply;
  }
  
  // 질문을 보내고 답을 보여 줍니다 (입력창과 빠른 응답 버튼 공용)
  async function ask(text) {
    if (waiting) return;
    waiting = true;
    chatbotSend.disabled = true;
    addMessage(text, true);
    showTyping();
    const reply = await askClaude(text);
    hideTyping();
    addMessage(reply, false);
    chatbotSend.disabled = false;
    waiting = false;
  }
  
  // 전송 처리
  function handleSend() {
    const message = chatbotInput.value.trim();
    if (!message || waiting) return;
    chatbotInput.value = '';
    ask(message);
  }
  
  // 이벤트 리스너
  chatbotSend.addEventListener('click', handleSend);
  
  // 컴퓨터에서는 Enter로 보내고 Shift+Enter로 줄을 바꿉니다. (휴대폰은 전송 버튼으로 보냄)
  chatbotInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
    e.preventDefault();
    handleSend();
  });
  
  // 외부에서 AI 상담 시작 (폼 제출 후 호출)
  window.startAiConsult = function() {
    customerData = window.customerData;
    
    // 챗봇 열기
    chatbotToggle.classList.add('active');
    chatbotWindow.classList.add('open');
    
    // 기존 메시지 초기화
    chatbotMessages.innerHTML = '';
    chatHistory = [];
    
    // 새 세션 ID 생성 (타임스탬프 + 랜덤)
    sessionId = newSessionId();
    
    // 예약 안내 고정 메시지 (계약서 링크는 문의 내용이 미리 채워진 주소)
    const notice = document.createElement('div');
    notice.className = 'chat-notice';
    notice.innerHTML = `
      <span style="color:#dc2626;">예식 일자가 겹친다면 계약서를 작성하신 분에게 우선권이 부여됩니다.</span><br>
      <a href="https://docs.google.com/forms/d/1EzQ5QqhpNCteELl0BkTOEYBkFr-Zok0W_9fTnRrAsJ0/viewform" target="_blank" style="color:#6b5444; text-decoration:underline;">📄 계약서 작성하기</a>
    `;
    if (customerData && typeof contractLink === 'function') notice.querySelector('a').href = contractLink(customerData);
    chatbotMessages.appendChild(notice);
    
    // AI 인사 메시지 ('여기' = 안내 자료) + 예약 안내
    closeSource();
    const hello = customerData
      ? `${customerData.name}님, ${customerData.date} ${customerData.venue} 예식으로 문의해 주셨네요! ✧`
      : '안녕하세요! 코스보스 웨딩필름입니다 ✧';
    addIntro(hello);
    if (customerData) addMessage(customerData.availability === '가능' ? BOOKING_GUIDE : UNCHECKED_GUIDE, false);
    
    // 빠른 응답 버튼 추가
    addQuickReplies();
    
    chatbotInput.focus();
  };
  
  // 빠른 응답 버튼
  function addQuickReplies() {
    const quickReplies = [
      '(예시) 상품 구성이 궁금해요.',
      '(예시) 계약금 입금 후에 취소할 수 있나요?',
    ];
    
    const container = document.createElement('div');
    container.className = 'quick-replies';
    
    quickReplies.forEach(text => {
      const btn = document.createElement('button');
      btn.className = 'quick-reply-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        if (waiting) return;
        // 버튼 컨테이너 제거
        container.remove();
        // 메시지 전송
        ask(text);
      });
      container.appendChild(btn);
    });
    
    chatbotMessages.appendChild(container);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }
});
