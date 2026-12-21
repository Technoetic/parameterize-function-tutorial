import { questions } from '../domain/questions.mjs';
import { practiceUrl, summaryUrl, lessonUrl } from '../domain/routes.mjs';
import { icon } from '../ui/icons.mjs';
import { codeBlock } from '../ui/code.mjs';

export class PracticeScreen {
  constructor(n) {
    this.n = n;
    this.title = `연습 문제 ${n} · 함수 매개변수화`;
  }

  render({ answers }) {
    const n = this.n;
    const q = questions[n - 1];
    const selected = answers[n - 1];
    const correct = selected === q.answer;
    const answered = selected >= 0;
    const completed = questions.map((item, i) => item.answer === answers[i]);
    const count = completed.filter(Boolean).length;
    const next = completed.findIndex((ok, i) => !ok && i >= n);
    const retry = completed.findIndex(ok => !ok);
    const all = count === questions.length;
    const forward = next !== -1 ? next + 1 : retry + 1;
    const prev = `<a class="text-btn" data-route href="${n === 1 ? lessonUrl(5) : practiceUrl(n - 1)}">
      ${icon('back', 18)}${n === 1 ? '결과 검증' : '이전 문제'}</a>`;
    return `<div class="intro">
        <div><h1>연습 문제 <span lang="en">Practice</span></h1>
          <p>새로운 상황에서 달라지는 값과 그대로 둘 동작을 구분해 보세요.</p>
        </div>
        <button type="button" data-restart class="small-btn">${icon('reset', 16)}다시 풀기</button>
      </div>
      <section class="exercise" aria-labelledby="question-title">
        <div class="exercise-head">
          <div><b>${count} / ${questions.length} 정답</b><span class="quiz-status">${all ? '모두 풀었어요!' : '이 탭에서 풀이를 이어 갈 수 있어요.'}</span></div>
          <nav aria-label="문제 번호">${questions.map((question, i) => `<a href="${practiceUrl(i + 1)}" data-route aria-label="${i + 1}번 문제${completed[i] ? ', 정답' : answers[i] >= 0 ? ', 다시 풀기' : ''}"
            class="q-no ${completed[i] ? 'solved' : ''}" ${n === i + 1 ? 'aria-current="page"' : ''}>${i + 1}</a>`).join('')}</nav>
        </div>
        <div class="exercise-body">
          <div>
            <span class="eyebrow">QUESTION 0${n}</span>
            <h2 id="question-title">${q.title}</h2>
            <p class="lead">${q.prompt}</p>
            ${codeBlock(q.code, { name: 'practice.js', compact: true })}
          </div>
          <div class="answer-area">
            <div role="group" aria-label="보기" class="options">
              ${q.options.map((option, i) => {
                const chosen = selected === i;
                const style = !chosen ? '' : correct ? 'right' : 'wrong';
                return `<button type="button" data-answer="${i}" aria-pressed="${chosen}" class="answer ${style}"><b>${'ABC'[i]}</b><span>${option}</span>
                  ${chosen ? icon(correct ? 'check' : 'no') : ''}</button>`;
              }).join('')}
            </div>
            ${answered ? `<div class="explanation ${correct ? 'right' : 'wrong'}" role="status"><b>${correct ? '정답입니다.' : '다시 생각해 보세요.'}</b> ${q.why[selected]}</div>` : ''}
            <div class="actions">
              ${prev}
              ${correct
                ? `<a class="primary" data-route href="${all ? summaryUrl : practiceUrl(forward)}">${all ? '핵심 정리' : forward > n ? '다음 문제' : '남은 문제'}${icon('arrow',18)}</a>`
                : `<button type="button" disabled class="primary">다음 문제${icon('arrow',18)}</button>`}
            </div>
          </div>
        </div>
      </section>`;
  }

  handle(button, state) {
    const { answer } = button.dataset;
    if (answer === undefined) return false;
    state.answers[this.n - 1] = Number(answer);
    return true;
  }
}
