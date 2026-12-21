import { readRoute } from './domain/routes.mjs';
import { questions } from './domain/questions.mjs';
import { LessonScreen } from './screens/lesson.mjs';
import { PracticeScreen } from './screens/practice.mjs';
import { SummaryScreen, MissingScreen } from './screens/summary.mjs';
import { Session } from './services/session.mjs';
import { Navigation } from './services/navigation.mjs';
import { icon } from './ui/icons.mjs';
import { codeTextOf } from './ui/code.mjs';

const BUILD = 'pf-165e27b2367cbece';
const root = document.documentElement;
const main = document.querySelector('main');
const themeButton = document.getElementById('theme');
const session = new Session();
let current, viewId = 0;
const endpoint = new URL(location.href);
if (endpoint.searchParams.has('_pfDoc')) {
  endpoint.searchParams.delete('_pfDoc');
  history.replaceState(history.state, '', endpoint);
}

for (const el of document.querySelectorAll('[data-icon]')) {
  el.replaceWith(document.createRange().createContextualFragment(icon(el.dataset.icon,
    el.dataset.icon === 'github' ? 22 : el.dataset.icon === 'external' ? 14 : 19)));
}

function theme() {
  const dark = session.state.theme === 'dark';
  root.dataset.theme = session.state.theme;
  document.querySelector('meta[name="theme-color"]').content = dark ? '#17211e' : '#f9f8f3';
  themeButton.innerHTML = icon(dark ? 'sun' : 'moon', 21);
  themeButton.title = dark ? '밝은 테마로 전환' : '어두운 테마로 전환';
  themeButton.setAttribute('aria-label', themeButton.title);
}

const notices = {
  pending: '새 버전이 있어요. 다음 화면으로 이동할 때 적용됩니다.',
  unavailable: '버전을 확인하지 못했어요. 현재 화면에서 계속 실습할 수 있습니다.',
  protected: '새 버전이 있지만 아직 저장되지 않은 풀이가 있어요. 이 탭에서 풀이를 보관합니다.',
  'stale-entry': '배포 중에 이전 문서가 도착했어요. 잠시 후 다시 확인하거나 현재 버전으로 이동하세요.',
  'storage-unavailable': '탭 저장소가 차단되어 자동 업데이트를 보류했어요. 현재 버전으로 계속할 수 있습니다.'
};
let loadingTimer;
function notice(state, pending) {
  const el = document.getElementById('connect');
  root.dataset.webappState = state;
  clearTimeout(loadingTimer);
  main.removeAttribute('aria-busy');
  el.hidden = true;
  if (state === 'checking') {
    main.setAttribute('aria-busy', 'true');
    loadingTimer = setTimeout(() => {
      el.textContent = '최신 버전을 확인하고 있습니다…';
      el.hidden = false;
    }, 500);
    return;
  }
  if (!notices[state]) return;
  el.innerHTML = `<span>${notices[state]}</span>`
    + (state === 'pending' ? '' : '<button type="button" data-retry>다시 확인</button>')
    + (pending && ['unavailable','stale-entry','storage-unavailable','protected'].includes(state)
      ? '<button type="button" data-current>현재 버전으로 이동</button>' : '');
  el.hidden = false;
}

function storageNotice() {
  const el = document.getElementById('storage');
  el.hidden = session.readable && !session.dirty;
  if (!el.hidden) el.innerHTML = '<span>탭에 저장할 수 없어요. 새로고침하면 이번 풀이가 사라질 수 있습니다.</span><button type="button" data-save>저장 재시도</button>';
}

function save() {
  session.save();
  storageNotice();
}

function paint() {
  main.innerHTML = current.render(session.state);
  viewId++;
}

function show(moveFocus) {
  const { page, n } = readRoute(location.href, questions.length);
  current = page === 'lesson' ? new LessonScreen(n) :
    page === 'practice' ? new PracticeScreen(n) :
    page === 'summary' ? new SummaryScreen() : new MissingScreen();
  root.dataset.screen = page;
  root.dataset.index = String(n ?? 0);
  document.title = current.title + ' · 리팩토링 카페';
  for (const link of document.querySelectorAll('.nav a')) {
    if (link.dataset.key === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  paint();
  if (moveFocus) {
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

let toastTimer;
function announce(text) {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 2000);
}

async function copy(button) {
  const text = codeTextOf(button.closest('.code-panel'));
  const stamp = viewId;
  try {
    await navigator.clipboard.writeText(text);
    if (viewId !== stamp) return;
    button.innerHTML = icon('check', 17);
    announce('코드를 복사했어요.');
    setTimeout(() => { if (button.isConnected) button.innerHTML = icon('copy',17); }, 1800);
  } catch {
    if (viewId !== stamp) return;
    const dialog = document.getElementById('copy-dialog');
    const area = dialog.querySelector('textarea');
    area.value = text;
    dialog.showModal();
    area.select();
  }
}

function interact(button) {
  if (button === themeButton) {
    session.state.theme = session.state.theme === 'dark' ? 'light' : 'dark';
    theme();
    save();
    return;
  }
  if (button.classList.contains('copy')) return void copy(button);
  if (button.id === 'close-dialog') return document.getElementById('copy-dialog').close();
  if (button.classList.contains('hint')) {
    const note = document.getElementById('hint-note');
    note.hidden = !note.hidden;
    button.setAttribute('aria-expanded', String(!note.hidden));
    button.innerHTML = icon('hint',19) + (note.hidden ? '힌트 보기' : '힌트 닫기');
    return;
  }
  if (button.hasAttribute('data-print')) return window.print();
  if (button.hasAttribute('data-retry')) return void nav.retry();
  if (button.hasAttribute('data-current')) return nav.stayInVersion();
  if (button.hasAttribute('data-save')) {
    save();
    if (!session.dirty) {
      announce('저장했어요.');
      if (nav.pending) void nav.retry();
    }
    return;
  }
  if (button.hasAttribute('data-restart')) {
    if (!session.state.answers.every(x => x === -1) &&
        !window.confirm('이 탭의 연습 문제 답을 지우고 1번부터 다시 풀까요?')) return;
    session.state.answers.fill(-1);
    save();
    paint();
    void nav.go('?page=practice');
    return;
  }
  if (!current.handle?.(button, session.state)) return;
  const key = ['shot','option','switch','answer','bug'].find(k => k in button.dataset);
  const hadHint = document.querySelector('.hint[aria-expanded="true"]');
  save();
  paint();
  if (hadHint) document.querySelector('.hint')?.click();
  const target = key === 'switch' ? '[data-option="0"]' : '[data-' + key + '="' + button.dataset[key] + '"]';
  main.querySelector(target)?.focus({ preventScroll: true });
}

const nav = new Navigation(BUILD, session, show, notice);
document.addEventListener('click', event => {
  if (event.defaultPrevented) return;
  if (event.target.closest('.skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  const a = event.target.closest('a[data-route]');
  if (a && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    void nav.go(a.href);
    return;
  }
  const button = event.target.closest('button');
  if (button && !button.disabled) interact(button);
});
window.addEventListener('pageshow', event => {
  // Another document in this tab may have saved newer progress while this
  // document was kept in BFCache. Never replace an unsaved local attempt.
  if (event.persisted && !session.dirty) {
    Object.assign(session, new Session());
    storageNotice();
    theme();
    show(false);
  }
});
theme();
storageNotice();
show(false);
root.dataset.webappBuild = BUILD;
if (document.readyState === 'complete') void nav.guard.check();
