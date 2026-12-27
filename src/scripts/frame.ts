// 작품 페이지의 틀. 글은 모두 HTML에 있고, 여기서는 어느 구역을 보일지만 정한다.
// 보는 구역은 주소의 #이 정한다. 화면이 낮으면 틀을 벗겨 세로로 이어진 배치로 둔다.
const root = document.documentElement;
const all = <T extends HTMLElement>(sel: string, from: ParentNode = document) => [...from.querySelectorAll<T>(sel)];
const tall = matchMedia('(min-height:600px)');
const narrow = matchMedia('(max-width:820px)');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const secs = all('[data-sec]');
const why = document.querySelector<HTMLDetailsElement>('.why-yellow');
const plot = document.querySelector<HTMLDetailsElement>('details.plot');
const scene = document.querySelector('.stage .scene');

const current = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  return secs.find((s) => s.dataset.sec === id) ?? secs[0];
};

let shown = '';
function show(focus: boolean) {
  if (!root.classList.contains('framed')) return;
  const sec = current();
  const id = sec.dataset.sec ?? '';
  secs.forEach((s) => s.classList.toggle('on', s === sec));
  root.classList.toggle('inside', id !== 'top');
  const tab = id.startsWith('q-') ? 'asks' : id === 'sources' && document.getElementById('takeaways') ? 'takeaways' : id;
  all<HTMLAnchorElement>('.menu a').forEach((a) => {
    if (a.hash === `#${tab}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  // 화면을 돌린 것뿐이면 보던 단계에 그대로 둔다.
  if (sec.classList.contains('ask') && id !== shown) step(sec, 0, false);
  shown = id;
  measure(sec);
  if (focus) {
    const h = sec.querySelector<HTMLElement>('h1,h2');
    h?.setAttribute('tabindex', '-1');
    h?.focus({ preventScroll: true });
  }
}

// 옆으로 넘기는 카드
const measures = new Map<Element, () => void>();
const measure = (from: Element) => all('.reel', from as HTMLElement).forEach((r) => measures.get(r)?.());
all('.reel').forEach((reel) => {
  const cards = [...reel.children] as HTMLElement[];
  const ctl = document.createElement('div');
  ctl.className = 'ctl';
  ctl.innerHTML = '<button type="button">이전</button><button type="button">다음</button><span></span>';
  const [prev, next] = all<HTMLButtonElement>('button', ctl);
  const count = ctl.querySelector('span')!;
  reel.after(ctl);
  const pitch = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : reel.clientWidth);
  const left = (card: HTMLElement) => Math.min(card.offsetLeft - cards[0].offsetLeft, reel.scrollWidth - reel.clientWidth);
  // goal은 단추가 향하는 자리, seen은 읽던 카드다. 화면을 돌려 배치가 바뀌면 seen으로 되돌린다.
  let goal = 0;
  let seen = 0;
  let settle = 0;
  const update = () => {
    if (!reel.clientWidth) return;
    const fits = reel.scrollWidth <= reel.clientWidth + 4;
    const end = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 4;
    const at = end ? cards.length : Math.round(reel.scrollLeft / pitch()) + 1;
    ctl.classList.toggle('fits', fits);
    // 꺼지는 단추에 초점이 있으면 초점이 문서 밖으로 떨어진다. 옆 단추로 옮기면 엔터를 이어 누를 때 되돌아가므로 카드 묶음으로 옮긴다.
    const held = document.activeElement;
    prev.disabled = reel.scrollLeft < 4;
    next.disabled = end;
    count.textContent = `${cards.length}장 가운데 ${at}번째`;
    if (fits) reel.removeAttribute('tabindex');
    else reel.tabIndex = 0;
    if (!fits && ((held === prev && prev.disabled) || (held === next && next.disabled))) reel.focus({ preventScroll: true });
  };
  const move = (d: number) => {
    const stops = cards.map(left);
    goal = d > 0 ? stops.find((x) => x > goal + 4) ?? goal : stops.findLast((x) => x < goal - 4) ?? 0;
    reel.scrollTo({ left: goal, behavior: calm ? 'auto' : 'smooth' });
  };
  const rest = () => {
    if (!reel.clientWidth || reel.scrollWidth <= reel.clientWidth + 4) return;
    goal = reel.scrollLeft;
    // 넓은 화면에서는 끝의 여러 카드가 같은 자리에 멈춘다. 읽던 카드의 자리 그대로면 다시 세지 않는다.
    if (Math.abs(goal - left(cards[seen])) < 4) return;
    const end = goal + reel.clientWidth >= reel.scrollWidth - 4;
    seen = end ? cards.length - 1 : Math.round(goal / pitch());
  };
  // 카드 간격이 달라졌거나 세로 배치에서 돌아왔으면 읽던 카드로 되돌린다.
  let laid = 0;
  const layout = () => {
    const gap = !reel.clientWidth || reel.scrollWidth <= reel.clientWidth + 4 ? 0 : pitch();
    if (gap && gap !== laid) {
      goal = left(cards[seen]);
      reel.scrollTo({ left: goal, behavior: 'instant' });
    }
    laid = gap;
    update();
  };
  new ResizeObserver(layout).observe(reel);
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  reel.addEventListener('scroll', () => {
    update();
    clearTimeout(settle);
    settle = window.setTimeout(rest, 150);
  }, { passive: true });
  // 글이 긴 카드는 키보드 초점을 받는다. 화면 밖에 있던 카드면 끌어온다.
  reel.addEventListener('focusin', (e) => {
    const card = cards.find((c) => c.contains(e.target as Node));
    if (!card || reel.scrollWidth <= reel.clientWidth + 4) return;
    goal = left(card);
    reel.scrollTo({ left: goal, behavior: calm ? 'auto' : 'smooth' });
  });
  measures.set(reel, layout);
});

// 물음의 단계
function step(ask: HTMLElement, n: number, focus = true) {
  ask.dataset.step = String(n);
  all<HTMLButtonElement>('.steps button', ask).forEach((b) => {
    if (b.dataset.to === String(n)) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });
  if (n === 2) resets.get(ask)?.();
  measure(ask);
  if (focus) ask.querySelector<HTMLElement>('.wrap')?.scrollTo(0, 0);
}
const resets = new Map<Element, () => void>();

all('.ask').forEach((ask) => {
  all<HTMLButtonElement>('.steps button', ask).forEach((b) => b.addEventListener('click', () => step(ask, Number(b.dataset.to))));

  // 두 견해: 손잡이를 밀어 한쪽을 넓힌다. 처음은 언제나 반반이다.
  const spread = ask.querySelector<HTMLElement>('.spread')!;
  const grip = ask.querySelector<HTMLElement>('.grip')!;
  const sides = all('.side', spread);
  const names = sides.map((s) => s.querySelector('h3')?.textContent ?? '');
  let share = 50;
  let dragging = false;
  const set = (v: number) => {
    share = Math.max(18, Math.min(82, v));
    spread.style.setProperty('--s', String(share));
    sides[0].classList.toggle('slim', share < 32);
    sides[1].classList.toggle('slim', share > 68);
    grip.setAttribute('aria-valuenow', String(Math.round(share)));
    grip.setAttribute('aria-valuetext', share > 58 ? `${names[0]} 쪽이 넓음` : share < 42 ? `${names[1]} 쪽이 넓음` : '반반');
  };
  const flip = (side: HTMLElement, on: boolean) => {
    side.classList.toggle('flipped', on);
    const b = side.querySelector<HTMLButtonElement>('.flip')!;
    b.textContent = on ? '견해로 돌아가기' : '이 견해가 답해야 할 것';
  };
  resets.set(ask, () => {
    set(50);
    sides.forEach((s) => flip(s, false));
    judge();
  });
  const judge = () => {
    if (share !== 50 || dragging || !spread.offsetHeight || spread.querySelector('.flipped')) return;
    // 반반일 때 본문이 네 줄도 안 보이면, 두 이름만 같은 크기로 보여 주고 고르게 한다.
    spread.classList.remove('peek');
    const cramped = sides.some((s) => {
      const tx = s.querySelector<HTMLElement>('.tx')!;
      const line = parseFloat(getComputedStyle(tx).lineHeight);
      // 뒤집히는 움직임의 영향을 받지 않는 offset 값으로 잰다.
      const foot = s.querySelector<HTMLElement>('.flip')!.offsetHeight;
      return s.offsetTop + s.offsetHeight - foot - tx.offsetTop < line * 4;
    });
    spread.classList.toggle('peek', cramped);
  };
  // 무대가 물러나는 동안 자리가 변하므로, 크기가 바뀔 때마다 다시 본다.
  new ResizeObserver(judge).observe(spread);
  spread.addEventListener('transitionend', (e) => { if (e.target === spread) judge(); });

  grip.addEventListener('pointerdown', (e) => {
    dragging = true;
    spread.classList.add('drag');
    grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const r = spread.getBoundingClientRect();
    set(narrow.matches ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100);
  });
  const drop = () => {
    if (!dragging) return;
    dragging = false;
    spread.classList.remove('drag');
    set(share > 62 ? 82 : share < 38 ? 18 : 50);
  };
  grip.addEventListener('pointerup', drop);
  grip.addEventListener('pointercancel', drop);
  grip.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -32, ArrowUp: -32, ArrowRight: 32, ArrowDown: 32 }[e.key];
    if (!d) return;
    e.preventDefault();
    set(share + d);
  });
  sides.forEach((side, i) => {
    side.querySelector('.flip')?.addEventListener('click', () => flip(side, !side.classList.contains('flipped')));
    side.addEventListener('click', (e) => {
      if ((e.target as Element).closest('.flip')) return;
      const closed = side.classList.contains('slim') || (spread.classList.contains('peek') && share === 50);
      if (closed && root.classList.contains('framed')) set(i === 0 ? 82 : 18);
    });
  });
});

function fit() {
  const on = tall.matches;
  root.classList.toggle('framed', on);
  if (why) why.open = !on;
  if (plot) plot.open = on;
  if (on) show(false);
  else if (location.hash) current().scrollIntoView();
}
// 손가락 화면에서는 주소창이 접히기만 해도 높이가 변한다. 읽는 중에 배치가 바뀌지 않게, 돌렸을 때만 다시 정한다.
let width = innerWidth;
if (matchMedia('(hover:none)').matches) {
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    if (tall.matches !== root.classList.contains('framed')) fit();
  });
} else {
  tall.addEventListener('change', fit);
}
addEventListener('beforeprint', () => { if (why) why.open = true; });
addEventListener('afterprint', () => { if (why) why.open = !root.classList.contains('framed'); });
narrow.addEventListener('change', () => show(false));
addEventListener('resize', () => measure(document.body));
addEventListener('hashchange', () => show(true));
fit();
(window as any).frameReady = true;
setTimeout(() => scene?.classList.add('play'), 700);
