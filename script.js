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
		// 페이지별로 언어에 따라 다르게 보이게 할 수 있도록 (예: 김시락 페이지의 블러·오디오)
		document.body.classList.toggle('lang-en', isEn);
		document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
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

// 스크린리더(특히 아이폰 VoiceOver)에서 문단이 잘게 끊겨 읽히지 않게
(function () {
	// 하이라이트 단어(<mark>)는 '형광펜' 역할이 있어서 앞뒤로 끊겨 읽힘 → 역할만 지움 (모양은 그대로)
	document.querySelectorAll('mark:not(.tip)').forEach(function (m) {
		m.setAttribute('role', 'none');
	});
	// 본문의 줄바꿈(<br>)마다 VoiceOver가 문단을 끊어 읽어서, 같은 모양의 줄바꿈(span.br, 모양은 style.css)으로 바꿈
	document.querySelectorAll('.content br').forEach(function (br) {
		const s = document.createElement('span');
		s.className = 'br';
		br.replaceWith(s);
	});

	// 문단 안의 글자들을 링크·말풍선 사이 구간별로 하나의 덩어리(role="text")로 묶음
	// → VoiceOver(맥·아이폰)가 <mark>, <span> 등 태그마다 끊지 않고 이어서 읽음
	// 링크·각주·말풍선 단어는 눌러야 하므로 묶지 않고 그대로 둠
	const INTERACTIVE = 'a, button, input, select, textarea, [tabindex], [role="button"]';
	document.querySelectorAll('.content p, .content li, .content dd, .content dt, .content figcaption, .content td, .content th').forEach(function (el) {
		if (el.matches('.line') || el.closest('[role="text"]')) return; // 김지수 대본의 화자/대사 줄은 제외
		let run = [];
		function flush() {
			const hasText = run.some(function (n) { return n.textContent.trim() !== ''; });
			const worthIt = run.length > 1 || (run[0] && run[0].nodeType === 1);
			if (hasText && worthIt) {
				const w = document.createElement('span');
				w.className = 'vo-run';
				w.setAttribute('role', 'text');
				run[0].before(w);
				run.forEach(function (n) { w.appendChild(n); });
			}
			run = [];
		}
		Array.from(el.childNodes).forEach(function (n) {
			const interactive = n.nodeType === 1 && (n.matches(INTERACTIVE) || n.querySelector(INTERACTIVE));
			if (interactive) flush(); else run.push(n);
		});
		flush();
	});
	// 각주 번호와 돌아가기 링크가 "1", "위쪽 화살표"로만 읽히지 않게
	document.querySelectorAll('sup a[href^="#note-"]').forEach(function (a) {
		a.setAttribute('aria-label', '각주 ' + a.textContent.trim());
	});
	document.querySelectorAll('a.back').forEach(function (a) {
		a.setAttribute('aria-label', '본문으로 돌아가기');
	});
})();

// 단어 설명: <mark class="tip" data-tip="설명">단어</mark>
// - 넓은 화면(1100px 이상)이고 마우스가 있는 기기: 마우스를 올리거나 누르면 본문 상자 왼쪽에 말풍선
// - 그 밖(모바일·태블릿 등 터치 기기, 좁은 화면): 호버 없이, 누르면 화면 가운데 모달(창)로 설명이 뜸
(function () {
	const tips = document.querySelectorAll('.tip[data-tip]');
	if (!tips.length) return;

	// 말풍선은 '넓은 화면 + 마우스가 있는 기기'에서만. 휴대폰·태블릿 같은 터치 기기는 화면이 넓어도 누르면 아래로 펼침
	const WIDE = 1100;
	const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
	const isWide = function () { return window.innerWidth >= WIDE && hoverQuery.matches; };

	const box = document.createElement('div');
	box.className = 'tip-box';
	box.id = 'tip-box';
	box.setAttribute('role', 'tooltip');
	box.hidden = true;
	document.body.appendChild(box);

	let current = null;     // 지금 말풍선이 떠 있는 단어
	let pinned = false;     // 눌러서 고정했는지

	const content = document.querySelector('.content');

	/* ---------- 넓은 화면: 말풍선 ---------- */

	// 본문 상자(.content) 왼쪽에 1rem 띄우고, 위쪽은 단어와 같은 높이에
	function place() {
		if (!current) return;
		box.style.cssText = '';
		if (!isWide() || !content) return;

		const c = content.getBoundingClientRect();
		const word = current.getClientRects()[0] || current.getBoundingClientRect();
		const gap = parseFloat(getComputedStyle(document.documentElement).fontSize);   // 1rem
		const margin = 20;                                                              // 화면 가장자리 여백
		const lineY = window.innerHeight / 2;                                           // 가운데 수평선 높이

		box.style.left = 'auto';
		box.style.right = (window.innerWidth - c.left + gap) + 'px';
		box.style.width = Math.min(720, c.left - gap - margin) + 'px';
		box.style.maxHeight = (window.innerHeight - margin - c.top) + 'px';            // 본문 상자 높이를 넘지 않게

		let top = word.top;
		const h = box.offsetHeight;
		if (top + h > window.innerHeight - margin) {          // 아래로 넘치면 넘치는 만큼만 올림
			top = window.innerHeight - margin - h;
		}
		box.style.top = top + 'px';

		// 스크롤해서 상자가 수평선 위로 올라가면, 수평선 위쪽 부분은 잘라서 수평선 뒤로 사라지게
		// (수평선 1px도 가리지 않도록 그 아래부터 보이게)
		const cut = lineY + 1 - top;
		if (cut > 0) box.style.clipPath = 'inset(' + cut + 'px 0 0 0)';
	}

	function show(el) {
		current = el;
		box.textContent = el.dataset.tip;
		box.hidden = false;
		box.scrollTop = 0;
		place();
	}
	function hide() {
		current = null;
		pinned = false;
		box.hidden = true;
	}

	/* ---------- 터치 기기·좁은 화면: 모달 ---------- */

	// <dialog>를 쓰면 Esc 닫기, 뒤쪽 화면 막기, 스크린리더 초점 이동을 브라우저가 알아서 해 줌
	const modal = document.createElement('dialog');
	modal.className = 'tip-modal';
	modal.setAttribute('aria-labelledby', 'tip-modal-title');
	modal.innerHTML =
		'<div class="tip-modal-inner">' +
			'<div class="tip-modal-head">' +
				'<p class="tip-modal-title" id="tip-modal-title"></p>' +
				'<button type="button" class="tip-modal-close" aria-label="닫기">✕</button>' +
			'</div>' +
			'<div class="tip-modal-body"></div>' +
		'</div>';
	document.body.appendChild(modal);
	const modalTitle = modal.querySelector('.tip-modal-title');
	const modalBody = modal.querySelector('.tip-modal-body');
	let opener = null;

	function openModal(el) {
		opener = el;
		modalTitle.textContent = el.textContent.trim();      // 누른 단어를 제목으로
		modalBody.textContent = el.dataset.tip;
		modal.showModal();
		modalBody.scrollTop = 0;
		if (content) content.style.overflow = 'hidden';      // 모달이 떠 있는 동안 뒤 본문은 스크롤되지 않게
	}
	function closeModal() {
		if (modal.open) modal.close();
	}
	modal.addEventListener('close', function () {
		if (content) content.style.overflow = '';
		if (opener) opener.focus();                          // 닫으면 누른 단어로 돌아가기
	});
	modal.querySelector('.tip-modal-close').addEventListener('click', closeModal);
	modal.addEventListener('click', function (e) {          // 창 바깥(어두운 배경)을 누르면 닫기
		if (e.target === modal) closeModal();
	});

	/* ---------- 공통 ---------- */

	tips.forEach(function (el) {
		if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
		el.setAttribute('role', 'button');                    // 스크린리더: "버튼"으로 읽힘
		el.setAttribute('aria-haspopup', 'dialog');

		el.addEventListener('mouseenter', function () { if (isWide()) show(el); });
		el.addEventListener('mouseleave', function () { if (isWide() && !pinned) hide(); });
		el.addEventListener('focus', function () { if (isWide()) show(el); });
		el.addEventListener('blur', function () { if (isWide() && !pinned) hide(); });

		function activate(e) {
			e.stopPropagation();
			if (!isWide()) { openModal(el); return; }
			if (current === el && pinned) { hide(); return; }
			show(el);
			pinned = true;      // 누르면 다른 곳을 누를 때까지 그대로
		}
		el.addEventListener('click', activate);
		el.addEventListener('keydown', function (e) {         // 키보드: Enter, 스페이스
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(e); }
		});
	});

	// 본문을 스크롤하면 말풍선이 단어를 따라감
	if (content) content.addEventListener('scroll', place, { passive: true });

	// 창 크기가 넓은 화면 ↔ 좁은 화면으로 바뀌면 열린 것을 정리
	let wasWide = isWide();
	window.addEventListener('resize', function () {
		const wide = isWide();
		if (wide !== wasWide) { hide(); closeModal(); wasWide = wide; }
		place();
	});

	// 넓은 화면: 다른 곳을 누르거나 Esc를 누르면 말풍선 닫기
	document.addEventListener('click', function (e) {
		if (!box.contains(e.target)) hide();
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') hide();
	});
})();
