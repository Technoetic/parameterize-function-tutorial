import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { beforeCode, afterCode, checkCode, compareOrders, espresso, originals } from '../src/domain/espresso.mjs';
import { questions } from '../src/domain/questions.mjs';
import { steps, lessonUrl, practiceUrl, readRoute, summaryUrl } from '../src/domain/routes.mjs';
import { blank, Session, validRecord } from '../src/services/session.mjs';
import { LessonScreen } from '../src/screens/lesson.mjs';
import { PracticeScreen } from '../src/screens/practice.mjs';
import { codeBlock } from '../src/ui/code.mjs';

test('the original orders and parameterized calculation agree on all old inputs', () => {
  assert.deepEqual(originals.map(f => f()), [30, 60, 90]);
  assert.deepEqual([1,2,3].map(espresso), [30, 60, 90]);
  assert.equal(espresso(4), 120);
  assert.deepEqual(compareOrders().map(row => row.ok), [true, true, true]);
  assert.deepEqual(compareOrders(true).filter(row => !row.ok), [
    { shots: 2, argument: 3, before: 60, after: 90, ok: false }
  ]);
});

test('copyable snippets execute in a clean context including assertions', () => {
  const values = [];
  const logger = { assert: assert.ok, log: xs => values.push(...xs) };
  runInNewContext(checkCode, { console: logger });
  assert.deepEqual(values, [30, 60, 90]);
  assert.equal(runInNewContext(beforeCode + '\ndouble();'), 60);
  assert.equal(runInNewContext(afterCode), 90);
  assert.equal(runInNewContext(afterCode + '\nespresso(4);'), 120);
});

test('text that looks like markup stays escaped inside code', () => {
  const raw = '<img src=x onerror="dangerous()">';
  assert.ok(!codeBlock(raw).includes('<img'));
  assert.match(codeBlock(raw), /&lt;img/);
});

const read = path => readRoute(new URL(path,'https://host.invalid/app/'),questions.length);
test('all screen URLs roundtrip under a Pages project path', () => {
  for (let i = 1; i <= steps.length; i++) assert.deepEqual(read(lessonUrl(i)), { page: 'lesson', n: i });
  for (let i = 1; i <= questions.length; i++) assert.deepEqual(read(practiceUrl(i)), { page: 'practice', n: i });
  assert.deepEqual(read(summaryUrl), { page: 'summary' });
  assert.deepEqual(read('?step=3&_pfDoc=debug'), { page: 'lesson', n: 3 });
});

test('ambiguous or nonexistent screens are not mistaken for the first lesson', () => {
  for (const link of ['?page=404','?step=0','?step=01','?step=1&step=2','?step=6','?page=practice&q=8','?page=summary&q=1','?page=practice&step=1','?page=summary&page=lesson']) {
    assert.equal(read(link).page,'missing',link);
  }
});

test('a learner can finish each exercise and undo a wrong call', () => {
  const s = blank();
  const pages = steps.map((_,i) => new LessonScreen(i + 1));
  function choose(i, dataset) { assert.equal(pages[i].handle({ dataset }, s), true); }
  choose(0, { shot: '2' });
  assert.match(pages[0].render(s), /double\(\) 호출 결과 60 mL/);
  choose(1, { option: '0' });
  assert.match(pages[1].render(s), /disabled/);
  choose(1, { option: '2' });
  assert.doesNotMatch(pages[1].render(s), /disabled/);
  choose(2, { option: '1' });
  assert.match(pages[2].render(s), /<mark>shots/);
  for (const n of [2,1,3]) {
    choose(3, { shot: String(n) });
    choose(3, { option: String(n - 1) });
  }
  assert.doesNotMatch(pages[3].render(s), /disabled/);
  choose(4, { bug: '' });
  assert.match(pages[4].render(s), /2 \/ 3 통과/);
  choose(4, { bug: '' });
  assert.match(pages[4].render(s), /3 \/ 3 통과/);
  assert.ok(validRecord(s));
});

test('jumping from a wrong or partial order to verification keeps the selected arguments', () => {
  const state = blank();
  const verify = new LessonScreen(5);
  state.replaced = [2,3,0];
  const out = verify.render(state);
  assert.match(out, /1 \/ 3 통과/);
  assert.match(out, /3샷은 아직/);
  assert.match(out, /disabled/);
  assert.match(out, /2샷은 espresso\(2\)/);
  verify.handle({dataset:{bug:''}}, state);
  assert.deepEqual(state.replaced, [1,2,0]);
  assert.match(verify.render(state), /3 \/ 3 통과/);
  verify.handle({dataset:{bug:''}}, state);
  assert.match(verify.render(state), /일부러 3/);
  new LessonScreen(4).handle({dataset:{option:'1'}}, state);
  assert.equal(state.mistake,false);
});

test('every quiz option has a response and a fresh session can finish', () => {
  const state = blank();
  assert.equal(state.answers.length, questions.length);
  questions.forEach((q, index) => {
    const screen = new PracticeScreen(index+1);
    assert.equal(new Set(q.options).size, 3);
    assert.equal(q.why.length, q.options.length);
    assert.ok(q.options[q.answer]);
    for (const option of [0,1,2,q.answer]) {
      screen.handle({dataset:{answer:String(option)}}, state);
      assert.equal(screen.render(state).includes(q.why[option]), true);
    }
  });
  assert.match(new PracticeScreen(5).render(state), /모두 풀었어요/);
});

test('only well-formed tab choices can be restored', () => {
  let data = null;
  const store = () => ({ getItem: () => data, setItem: (_, value) => { data = value; } });
  const s = new Session(store);
  s.state.shots = 3;
  assert.ok(s.save());
  assert.equal(new Session(store).state.shots, 3);
  for (const invalid of ['{','null','{"version":2}',JSON.stringify({...blank(),answers:[0,7]})]) {
    data = invalid;
    const recovered = new Session(store);
    assert.equal(recovered.state.shots, 1);
    assert.equal(recovered.save(), false);
    assert.equal(recovered.dirty,true);
    assert.equal(data,invalid);
  }
});

test('a quota failure preserves current choices, and a retry can succeed', () => {
  let fail = true;
  const s = new Session(() => ({ getItem: () => null, setItem() { if (fail) throw Error('quota'); } }));
  s.state.answers[0] = 1;
  assert.equal(s.save(),false);
  assert.deepEqual([s.dirty,s.saving,s.state.answers[0]],[true,false,1]);
  fail = false;
  assert.equal(s.save(),true);
  assert.equal(s.dirty,false);
});
