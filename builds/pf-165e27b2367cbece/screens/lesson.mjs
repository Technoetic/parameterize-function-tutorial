import { beforeCode, compareOrders, espresso, functionCode, orders, originals } from '../domain/espresso.mjs';
import { lessonUrl, practiceUrl, steps } from '../domain/routes.mjs';
import { codeBlock } from '../ui/code.mjs';
import { beanCount, icon } from '../ui/icons.mjs';

const headings = [
  '같은 레시피, 다른 샷 수',
  '어느 부분이 달라지나요?',
  '달라지는 자리에 이름 붙이기',
  '주문을 새 함수로 옮기기',
  '주문 결과가 그대로인가요?'
];
const subtitle = '같은 일을 하는 여러 함수를 하나로 합치고, 달라지는 값만 매개변수로 넘겨 보세요.';
const values = ['30', 'shots', '1'];
const label = ['한 샷의 양', '곱셈 연산', '샷 수'];
const done = (answers) => answers.every((n, index) => n === index + 1);

function progress(n) {
  return `<nav class="steps" aria-label="튜토리얼 단계"><ol>${steps.map((step, i) => {
    const past = i + 1 < n;
    return `<li class="${past ? 'past' : i + 1 === n ? 'now' : ''}">
      <a href="${lessonUrl(i + 1)}" data-route ${i + 1 === n ? 'aria-current="step"' : ''}>
        <span class="step-no">${i + 1}</span><span>${step}</span>
      </a>
    </li>`;
  }).join('')}</ol></nav>`;
}

function machine(state, n) {
  const { shots, replaced } = state;
  return `<div class="machine">
    <div class="art"><img src="./static/espresso.fd15a967254c91b2.png" width="1536" height="1024"
      alt="햇볕이 드는 카페에서 초록색 머신이 하트가 그려진 잔에 에스프레소를 내리고 있다." fetchpriority="high" draggable="false"></div>
    <div class="orders">
      <div class="order-head">
        <h2 id="order-label">${icon('cup', 21)}샷 수 선택</h2>
        <div class="result" role="status" aria-live="polite" aria-atomic="true">
          <span class="visually-hidden">${shots}샷 주문, </span>${n >= 4 ? '기존 추출량' : '추출량'} <strong>${originals[shots - 1]()} <span>mL</span></strong>
        </div>
      </div>
      <div class="selection" role="group" aria-labelledby="order-label">
        ${orders.map(k => `<button type="button" class="order" data-shot="${k}" aria-pressed="${shots === k}">
          ${beanCount(k)}<span>${k}샷</span>${n === 4 && replaced[k - 1] === k ? '<span class="tiny-check" aria-label="교체 완료">' + icon('check', 14) + '</span>' : ''}
        </button>`).join('')}
      </div>
    </div>
  </div>`;
}

function lead(title, body) {
  return `<h2 id="lesson-title" class="lesson-title">${title}</h2><p class="lead">${body}</p>`;
}

function feedback(correct, message) {
  return `<div class="feedback ${correct ? 'good' : 'again'}" role="status">
    ${icon(correct ? 'check' : 'hint', 18)}<span>${message}</span>
  </div>`;
}

function choices(items, selected) {
  return `<div class="choices" role="group" aria-label="코드에 적용할 값">
    ${items.map((name, index) => `<button type="button" class="choice" data-option="${index}" aria-pressed="${index === selected}">${name}</button>`).join('')}
  </div>`;
}

function first({ shots }) {
  const start = 4 * (shots - 1) + 1;
  return lead(headings[0], '이 카페의 에스프레소는 한 샷에 <b>30 mL</b>예요. 샷 수를 바꿔 가며 어떤 함수가 호출되는지 살펴보세요.')
    + codeBlock(beforeCode, { range: [start, start + 1, start + 2] })
    + `<p class="visually-hidden" role="status">${originals[shots - 1].name}() 호출 결과 ${espresso(shots)} mL</p>`;
}

function second({ difference, shots }) {
  const code = originals.join('\n');
  const messages = [
    '30은 한 샷의 양이에요. 세 함수가 모두 같은 수를 써요.',
    '세 함수에서 모두 곱셈을 해요. 곱하기 기호 뒤의 숫자를 비교해 보세요.',
    '맞아요. 30과 곱셈은 같고, 1·2·3만 달라져요. 그 자리가 샷 수예요.'
  ];
  return lead(headings[1], '함수 이름을 잠시 가리고 <b>return 뒤의 식</b>을 비교해 보세요. 주문마다 값이 달라지는 부분을 고르세요.')
    + codeBlock(code, { compact: true, range: [3 * shots - 1], mark: difference === 2 ? 'argument' : '' })
    + choices(label, difference)
    + (difference < 0 ? '' : feedback(difference === 2, messages[difference]));
}

function third({ parameter, shots }) {
  const correct = parameter === 1;
  const value = values[parameter] ?? '___';
  const code = correct ? functionCode + `\n\nespresso(${shots}); // ${espresso(shots)} mL`
    : `function espresso(shots) {\n  return 30 * ${value};\n}`;
  const explain = [
    '30 × 30은 언제나 900이에요. 주문한 샷 수를 계산에 써야 해요.',
    `shots는 매개변수예요. 지금 넘긴 인자는 ${shots}입니다. 샷 수를 바꿔 보세요.`,
    '1로 고정하면 2샷과 3샷도 30 mL가 돼요. 괄호 속 이름을 써 보세요.'
  ];
  return lead(headings[2], '새 함수의 괄호 안에 샷 수를 받을 <code>shots</code>를 적었어요. 곱셈식의 빈칸에도 알맞은 값을 넣어 보세요.')
    + codeBlock(code, { compact: true, mark: correct ? 'param' : 'blank' })
    + choices(values.map(value => '<code>' + value + '</code>'), parameter)
    + (parameter < 0 ? '' : feedback(correct, explain[parameter]));
}

function fourth({ shots, replaced }) {
  const current = replaced[shots - 1];
  const remaining = orders.filter(k => replaced[k - 1] !== k);
  const mapping = originals.map((fn, i) => {
    const value = replaced[i];
    return `${value ? 'espresso(' + value + ')' : fn.name + '()'}; // ${i + 1}샷 · ${value ? espresso(value) : fn()} mL`;
  });
  const next = remaining.find(k => k !== shots);
  return lead(headings[3], `<b>${shots}샷</b> 주문의 <code>${originals[shots - 1].name}()</code>를 <code>espresso( )</code>로 바꿔요. 넘길 인자를 골라 한 주문씩 교체하세요.`)
    + codeBlock(mapping.join('\n'), { name: 'orders.js', compact: true, range: [shots] })
    + choices(orders.map(k => '<code>espresso(' + k + ')</code>'), current - 1)
    + (!remaining.length
      ? feedback(true, '세 호출을 모두 옮겼어요. 이제 각 주문의 결과를 검증해요.')
      : current && current !== shots
        ? feedback(false, `지금은 ${espresso(current)} mL예요. 기존 ${espresso(shots)} mL와 같아지도록 인자를 바꿔 보세요.`)
        : `<div class="move-order"><span>${3 - remaining.length} / 3개 교체</span>${current && next ? `<button type="button" class="text-btn" data-switch="${next}">${next}샷으로 이동 ${icon('arrow',16)}</button>` : '<span>샷 수를 선택하면 주문이 바뀝니다.</span>'}</div>`);
}

function fifth({ mistake, shots, replaced }) {
  const rows = compareOrders(mistake, replaced);
  const errors = rows.filter(r => !r.ok);
  const complete = rows.length - errors.length;
  const failed = errors.length > 0;
  const untried = orders.filter(k => !replaced[k - 1] && !(mistake && k === 2));
  const scope = untried.length
    ? untried.join('·') + '샷은 아직 교체하지 않아 예시 인자를 넣었어요. '
    : '';
  const message = mistake ? '2샷 주문에 일부러 3을 넘겼어요. 어느 결과가 달라지는지 보세요.'
    : failed ? '4단계에서 고른 인자로 실행하니 기존 주문과 다른 결과가 나왔어요.'
      : '세 결과가 같아요. 기존 함수를 부르는 곳이 더 없으면 옛 함수를 지워도 돼요.';
  const repair = errors.map(r => r.shots + '샷은 espresso(' + r.shots + ')로 호출해야 ' + r.before + ' mL가 돼요.').join(' ');
  return lead(headings[4], scope + message)
    + `<div class="tests">
      <table>
        <caption class="visually-hidden">기존 주문과 새 함수의 결과 비교</caption>
        <thead><tr><th>주문</th><th>기존</th><th>새 호출</th><th>결과</th></tr></thead>
        <tbody>${rows.map(r => `<tr class="${r.shots === shots ? 'selected ' : ''}${r.ok ? '' : 'mismatch'}">
          <th scope="row">${r.shots}샷</th><td>${r.before} mL</td>
          <td><code>espresso(${r.argument})</code></td><td>${r.after} mL <span class="status-icon">${icon(r.ok ? 'check' : 'no', 16)}<span class="visually-hidden">${r.ok ? '일치' : '불일치'}</span></span></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="test-result ${failed ? 'mistake' : ''}">
      <strong role="status">${complete} / 3 통과</strong>
      <button type="button" data-bug class="small-btn">${icon(failed ? 'reset' : 'bug', 17)}${failed ? '오류 고치기' : '오류 넣어 보기'}</button>
    </div>
    ${failed ? feedback(false, repair) : ''}`;
}

const renderSteps = [first, second, third, fourth, fifth];

function bottom(n, state) {
  const more = n < steps.length;
  const blocked = (n === 2 && state.difference !== 2) || (n === 3 && state.parameter !== 1)
    || (n === 4 && !done(state.replaced)) || (n === 5 && compareOrders(state.mistake, state.replaced).some(row => !row.ok));
  const previous = n === 1
    ? `<button type="button" class="text-btn hint" aria-expanded="false" aria-controls="hint-note">${icon('hint',19)}힌트 보기</button>`
    : `<a class="text-btn" data-route href="${lessonUrl(n - 1)}" ${n === 2 ? 'data-webapp-next' : ''}>${icon('back',18)}이전 단계</a>`;
  const title = more ? '다음 단계' : '연습 문제 풀기';
  const next = blocked
    ? `<button type="button" class="primary" disabled>${title}${icon('arrow',19)}</button>`
    : `<a class="primary" data-route ${n === 1 ? 'data-webapp-next' : ''} href="${more ? lessonUrl(n + 1) : practiceUrl()}">${title}${icon('arrow',19)}</a>`;
  return `${n === 1 ? '<p id="hint-note" hidden class="hint-note">세 함수에서 <code>return 30 *</code>까지는 같아요. 그 뒤의 숫자만 주문마다 바뀝니다.</p>' : ''}
    <div class="actions">${previous}${next}</div>`;
}

export class LessonScreen {
  constructor(n) {
    this.n = n;
    this.title = steps[n - 1] + ' · 함수 매개변수화';
  }

  render(state) {
    const n = this.n;
    return `<div class="intro">
      <div><h1>함수 매개변수화 <span lang="en">Parameterize Function</span></h1>
        <p>${subtitle}</p></div>
      <span class="duration">${icon('clock',17)}약 5분</span>
    </div>
    ${progress(n)}
    <section class="studio" aria-labelledby="lesson-title">
      ${machine(state, n)}
      <div class="workspace step-${n}">
        ${renderSteps[n - 1](state)}
        ${bottom(n, state)}
      </div>
    </section>`;
  }

  handle(button, state) {
    const { shot, option, bug, switch: changeOrder } = button.dataset;
    if (shot || changeOrder) {
      state.shots = Number(shot || changeOrder);
    } else if (option !== undefined && this.n === 2) {
      state.difference = Number(option);
    } else if (option !== undefined && this.n === 3) {
      state.parameter = Number(option);
    } else if (option !== undefined && this.n === 4) {
      state.mistake = false;
      state.replaced[state.shots - 1] = Number(option) + 1;
    } else if (bug !== undefined && this.n === 5) {
      const missed = compareOrders(false, state.replaced).filter(row => !row.ok);
      state.shots = missed.at(0)?.shots ?? 2;
      state.mistake = missed.length === 0 && !state.mistake;
      for (const row of missed) state.replaced[row.shots - 1] = row.shots;
    } else return false;
    return true;
  }
}
