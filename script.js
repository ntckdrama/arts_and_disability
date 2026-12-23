// nav 스크롤 위치 유지
const navBox = document.querySelector('nav');

if (navBox) {
	let saved = null;
	try { saved = sessionStorage.getItem('navScroll'); } catch (e) {}

	if (saved !== null) {
		// nav에서 링크를 눌러 들어온 경우: 이전 위치 그대로
		navBox.scrollTop = Number(saved);
		try { sessionStorage.removeItem('navScroll'); } catch (e) {}
	} else {
		// 그 외: 현재 페이지 제목이 보이도록
		const here = location.pathname.split('/').pop() || 'index.html';
		const current = navBox.querySelector('li a[href="' + here + '"]');
		if (current) {
			navBox.scrollTop = current.offsetTop - navBox.clientHeight / 2;
		}
	}

	// nav 안의 링크를 누를 때 현재 위치 저장
	navBox.querySelectorAll('a').forEach(function (a) {
		a.addEventListener('click', function () {
			try { sessionStorage.setItem('navScroll', navBox.scrollTop); } catch (e) {}
		});
	});
}


// 오른쪽 위 버튼: 고대비 모드, 글자 작게, 글자 크게
(function () {
	const root = document.documentElement;
	const fontSizes = [14, 16, 18, 20, 22, 24, 26, 28, 30];   // px, 16이 기본
	let fontStep = 1;

	// 저장된 설정 불러오기
	try {
		if (localStorage.getItem('contrast') === 'high') root.classList.add('high-contrast');
		const s = localStorage.getItem('fontStep');
		if (s !== null && fontSizes[Number(s)]) fontStep = Number(s);
	} catch (e) {}

	// 버튼 만들기
	const tools = document.createElement('div');
	tools.className = 'site-tools';
	tools.innerHTML =
		'<button type="button" class="contrast-btn" aria-label="고대비 모드">◐</button>' +
		'<button type="button" class="font-minus" aria-label="글자 작게">−</button>' +
		'<button type="button" class="font-plus" aria-label="글자 크게">+</button>';
	document.body.appendChild(tools);

	const contrastBtn = tools.querySelector('.contrast-btn');
	const minusBtn = tools.querySelector('.font-minus');
	const plusBtn = tools.querySelector('.font-plus');

	function applyFontSize() {
		root.style.fontSize = fontSizes[fontStep] + 'px';
		minusBtn.disabled = fontStep === 0;
		plusBtn.disabled = fontStep === fontSizes.length - 1;
		try { localStorage.setItem('fontStep', fontStep); } catch (e) {}
	}

	function toggleContrast() {
		const on = root.classList.toggle('high-contrast');
		contrastBtn.setAttribute('aria-pressed', on);
		try { localStorage.setItem('contrast', on ? 'high' : 'normal'); } catch (e) {}
	}

	contrastBtn.setAttribute('aria-pressed', root.classList.contains('high-contrast'));
	contrastBtn.addEventListener('click', toggleContrast);
	minusBtn.addEventListener('click', function () { if (fontStep > 0) { fontStep--; applyFontSize(); } });
	plusBtn.addEventListener('click', function () { if (fontStep < fontSizes.length - 1) { fontStep++; applyFontSize(); } });
	applyFontSize();
})();

// 하부 페이지: 가운데 반원을 누르면 홈으로
(function () {
	const halfCircle = document.querySelector('.half-circle');
	const page = location.pathname.split('/').pop();
	const isHome = page === '' || page === 'index.html';

	if (!halfCircle || isHome) return;

	// 키보드·스크린리더로도 쓸 수 있게
	halfCircle.setAttribute('role', 'link');
	halfCircle.setAttribute('tabindex', '0');
	halfCircle.setAttribute('aria-label', '홈으로');
	halfCircle.style.cursor = 'pointer';

	function goHome() { location.href = 'index.html'; }

	halfCircle.addEventListener('click', goHome);
	halfCircle.addEventListener('keydown', function (e) {
		if (e.key === 'Enter') goHome();
	});
})();
// 본문 한/영 전환: .content 안에 <div lang="ko">와 <div lang="en">이 둘 다 있는 페이지에만 버튼이 생김
(function () {
	const content = document.querySelector('.content');
	if (!content) return;
	const ko = content.querySelector(':scope > [lang="ko"]');
	const en = content.querySelector(':scope > [lang="en"]');
	if (!ko || !en) return;

	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'lang-btn';
	document.body.appendChild(btn);

	function show(lang) {
		const isEn = lang === 'en';
		ko.hidden = isEn;
		en.hidden = !isEn;
		// 버튼에는 '바꿀 언어'를 표시
		btn.textContent = isEn ? '한' : 'EN';
		btn.lang = isEn ? 'ko' : 'en';
		btn.setAttribute('aria-label', isEn ? '한국어로 보기' : 'Read in English');
	}

	// 페이지에 들어오면 항상 국문부터 (영문으로 바꾼 것은 기억하지 않음)
	let lang = 'ko';
	show(lang);

	btn.addEventListener('click', function () {
		lang = lang === 'ko' ? 'en' : 'ko';
		show(lang);
		content.scrollTop = 0;   // 바꾼 글의 처음부터
	});
})();
