// ============================================
// 예식장소 확인 (카카오 장소 검색)
// ============================================
// 예식장소 칸에 글자를 치면 카카오맵 검색 결과가 칸 아래에 뜨고, 그중 하나를 골라야 제출됩니다.
// 고르면 정식 장소명·도로명 주소·좌표를 얻습니다. 목록에 없는 곳은 주소 검색으로 고릅니다.
// KAKAO_JS_KEY(booking.js)가 비어 있거나 카카오 검색을 쓸 수 없으면, 예전처럼 적은 그대로 받습니다.

(function () {
  const KAKAO_SDK_URL = 'https://dapi.kakao.com/v2/maps/sdk.js';
  const POSTCODE_URL = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
  const SEARCH_DELAY_MS = 250;
  const MAX_RESULTS = 6;
  const PICK_MESSAGE = '목록에서 예식장을 선택해 주세요';

  let input = null;
  let box = null;       // 칸 아래 영역 (목록, 고른 주소, 주소 검색)
  let list = null;
  let picked = null;    // 고른 장소 { name, address, x, y, url }
  let places = null;
  let geocoder = null;
  let active = false;
  let timer = null;
  let lastQuery = '';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error('load failed: ' + src));
      document.head.appendChild(s);
    });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // 카카오 검색을 못 쓰게 되면 예전 방식으로 돌아갑니다.
  function turnOff() {
    active = false;
    if (input) input.setCustomValidity('');
    if (list) list.replaceChildren();
  }

  function setPicked(place) {
    picked = place;
    list.replaceChildren();
    box.querySelector('.venue-postcode').replaceChildren();
    const line = box.querySelector('.venue-picked');
    if (place) {
      input.value = place.name;
      line.textContent = place.address;
      input.setCustomValidity('');
    } else {
      line.textContent = '';
      if (active) input.setCustomValidity(PICK_MESSAGE);
    }
  }

  function showResults(results) {
    list.replaceChildren();
    results.slice(0, MAX_RESULTS).forEach((r) => {
      const item = el('button', 'venue-item');
      item.type = 'button';
      item.appendChild(el('span', 'venue-item-name', r.place_name));
      item.appendChild(el('span', 'venue-item-addr', r.road_address_name || r.address_name));
      item.addEventListener('click', () => setPicked({
        name: r.place_name,
        address: r.road_address_name || r.address_name,
        x: r.x,
        y: r.y,
        url: r.place_url || ''
      }));
      list.appendChild(item);
    });
    const other = el('button', 'venue-item venue-item-other', results.length ? '찾는 곳이 목록에 없어요 (주소로 찾기)' : '검색 결과가 없어요. 주소로 찾기');
    other.type = 'button';
    other.addEventListener('click', openPostcode);
    list.appendChild(other);
  }

  function search(query) {
    lastQuery = query;
    places.keywordSearch(query, (results, status) => {
      if (query !== lastQuery || picked) return;   // 그 사이 다시 쳤거나 이미 골랐으면 버림
      const S = window.kakao.maps.services.Status;
      if (status === S.OK) showResults(results);
      else if (status === S.ZERO_RESULT) showResults([]);
      else turnOff();                              // 한도 초과·오류: 예전처럼 그냥 받음
    }, { size: MAX_RESULTS });
  }

  function onType() {
    if (!active) return;
    if (picked && input.value === picked.name) return;
    if (picked) setPicked(null);
    const query = input.value.trim();
    clearTimeout(timer);
    if (query.length < 2) { list.replaceChildren(); lastQuery = ''; return; }
    timer = setTimeout(() => search(query), SEARCH_DELAY_MS);
  }

  // 목록에 없는 곳: 주소 검색(다음 우편번호 서비스)으로 실제 주소를 고릅니다.
  async function openPostcode() {
    const holder = box.querySelector('.venue-postcode');
    list.replaceChildren();
    try {
      if (!(window.daum && window.daum.Postcode)) await loadScript(POSTCODE_URL);
      const typed = input.value.trim();
      new window.daum.Postcode({
        oncomplete: (data) => {
          const address = data.roadAddress || data.jibunAddress || data.address;
          const place = { name: typed || data.buildingName || address, address: address, x: '', y: '', url: '' };
          setPicked(place);
          geocoder.addressSearch(address, (found, status) => {
            if (status === window.kakao.maps.services.Status.OK && found[0] && picked === place) {
              place.x = found[0].x;
              place.y = found[0].y;
            }
          });
        },
        width: '100%',
        height: '100%'
      }).embed(holder);
      holder.classList.add('open');
    } catch (err) {
      turnOff();   // 주소 검색도 못 쓰면 적은 그대로 받음
    }
  }

  function build() {
    const style = el('style');
    style.textContent = `
      .venue-field{position:relative;margin-bottom:32px;text-align:left;}
      .venue-field input[name="venue"]{margin-bottom:0;}
      .venue-list{position:absolute;left:0;right:0;top:100%;z-index:20;background:#fff;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 4px 4px;box-shadow:0 6px 16px rgba(0,0,0,.08);max-height:320px;overflow-y:auto;}
      .venue-list:empty{display:none;}
      .venue-item{display:block;width:100%;text-align:left;background:#fff;border:0;border-bottom:1px solid #f3f4f6;padding:10px 14px;cursor:pointer;font-family:'Noto Sans KR',sans-serif;}
      .venue-item:last-child{border-bottom:0;}
      .venue-item:hover,.venue-item:focus{background:#f9fafb;outline:none;}
      .venue-item-name{display:block;font-size:14px;color:#333;}
      .venue-item-addr{display:block;font-size:12px;color:#9ca3af;margin-top:2px;}
      .venue-item-other{font-size:13px;color:#6b5444;}
      .venue-picked{font-family:'Noto Sans KR',sans-serif;font-size:13px;color:#6b7280;margin-top:6px;}
      .venue-picked:empty{display:none;}
      .venue-postcode{display:none;height:400px;margin-top:8px;border:1px solid #e5e7eb;border-radius:4px;overflow:hidden;}
      .venue-postcode.open{display:block;}
      .venue-postcode:empty{display:none;}
    `;
    document.head.appendChild(style);

    box = el('div', 'venue-field');
    input.parentNode.insertBefore(box, input);
    box.appendChild(input);
    list = el('div', 'venue-list');
    box.appendChild(list);
    box.appendChild(el('div', 'venue-picked'));
    box.appendChild(el('div', 'venue-postcode'));

    input.setAttribute('autocomplete', 'off');
    input.addEventListener('input', onType);
    // 제출 뒤 form.reset()이면 고른 장소도 지웁니다.
    input.form.addEventListener('reset', () => setTimeout(() => { if (active) setPicked(null); }, 0));
  }

  async function init() {
    input = document.querySelector('#contactForm input[name="venue"]');
    const key = typeof KAKAO_JS_KEY === 'string' ? KAKAO_JS_KEY : '';
    if (!input || !key) return;
    try {
      await loadScript(`${KAKAO_SDK_URL}?appkey=${encodeURIComponent(key)}&libraries=services&autoload=false`);
      await new Promise((resolve) => window.kakao.maps.load(resolve));
      places = new window.kakao.maps.services.Places();
      geocoder = new window.kakao.maps.services.Geocoder();
    } catch (err) {
      return;   // 카카오를 못 불러오면 예전처럼 그냥 받음
    }
    build();
    active = true;
    input.setCustomValidity(PICK_MESSAGE);
    if (input.value.trim().length >= 2) onType();
  }

  // 제출할 때 쓰는 값. 고른 장소가 없으면(검색을 못 쓴 경우) 적은 그대로입니다.
  window.venueInfo = function () {
    const typed = input ? input.value.trim() : '';
    if (!active || !picked) return { name: typed, address: '', x: '', y: '', url: '', label: typed };
    return Object.assign({}, picked, { label: `${picked.name} (${picked.address})` });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
