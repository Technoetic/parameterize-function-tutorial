// Each answer has its own explanation. Questions are ungraded and repeatable.
export const questions = [
  {
    title: '어떤 값을 꺼낼까요?',
    prompt: '인쇄소에서는 복사 한 장에 80원을 받습니다. 두 함수를 합칠 때 매개변수에 알맞은 이름을 고르세요.',
    code: 'function fiveCopies() {\n  return 80 * 5;\n}\nfunction tenCopies() {\n  return 80 * 10;\n}',
    options: ['pricePerPage (장당 가격)', 'copies (복사 매수)', 'total (최종 금액)'], answer: 1,
    why: ['80원은 두 식에서 같습니다. 곱하는 수 중 어느 쪽이 달라졌는지 보세요.', '5장과 10장이 달랐습니다. printCost(copies)에서 80 * copies를 반환하면 됩니다.', '최종 금액은 계산해서 돌려주는 결과입니다. 호출할 때 이미 알고 있는 값을 찾아보세요.']
  },
  {
    title: '매개변수와 인자는 어떻게 다를까요?',
    prompt: '아래 함수 정의와 호출에서 매개변수와 실제 인자를 순서대로 골라 보세요.',
    code: 'function espresso(shots) {\n  return 30 * shots;\n}\nespresso(2);',
    options: ['shots와 2', '30과 2', '2와 60'], answer: 0,
    why: ['shots는 값을 받을 자리에 붙인 이름이고, 2는 호출할 때 건넨 실제 값입니다.', '30은 이 예시에서 한 샷의 양을 뜻하는 고정값입니다.', '2는 인자이고 60은 반환값입니다. 함수 정의의 괄호 안을 보세요.']
  },
  {
    title: '시간 단위를 지킬 수 있나요?',
    prompt: '새 함수는 분 단위로 값을 받습니다. 기존 두 시간 요금과 같은 금액을 돌려주려면 어떻게 호출해야 할까요?',
    code: 'function twoHours() {\n  return 100 * 120;\n}\nfunction fee(minutes) {\n  return 100 * minutes;\n}',
    options: ['fee(2)', 'fee(100)', 'fee(120)'], answer: 2,
    why: ['2시간을 그대로 넘기면 2분 요금인 200원이 됩니다.', '100은 분당 금액입니다. 인자로 필요한 것은 이용 시간입니다.', '두 시간은 120분이므로 두 함수 모두 12,000원을 돌려줍니다.']
  },
  {
    title: '같은 모양이면 합쳐도 될까요?',
    prompt: '하나는 미리보기만 하고 다른 하나는 고객에게 실제로 발송합니다. 두 함수의 책임을 가장 잘 드러내는 설계를 고르세요.',
    code: 'function preview() {\n  render();\n}\nfunction publish() {\n  sendEmail();\n}',
    options: ['run(true)와 run(false)로 바꾼다.', 'preview()와 publish()를 따로 둔다.', 'run(1)과 run(2)로 바꾼다.'], answer: 1,
    why: ['true가 발송인지 미리보기인지 호출문에서 알기 어렵고, 실제 동작도 다릅니다.', '두 동작은 외부에 미치는 영향이 다릅니다. 각 이름을 유지하면 실수로 메일을 보내는 위험도 낮출 수 있습니다.', '번호를 붙여도 서로 다른 동작이라는 사실은 그대로입니다. 호출 의도만 읽기 어려워집니다.']
  },
  {
    title: '언제 기존 함수를 지울까요?',
    prompt: '세 가지 기존 함수를 새 함수로 교체하는 중입니다. 기존 함수의 정의를 제거할 수 있는 시점을 고르세요.',
    code: 'single(); // 30 mL\ndouble(); // 60 mL\ntriple(); // 90 mL',
    options: ['기존 호출을 모두 옮기고 각 결과를 확인한 뒤', '새 함수에서 1샷 주문 한 번이 성공한 뒤', '새로 추가한 4샷 주문이 성공한 뒤'], answer: 0,
    why: ['기존 세 주문의 동작과 남은 참조를 확인합니다. 외부에서 쓰는 공개 함수라면 기존 이름을 유지하는 방법도 검토하세요.', '2샷과 3샷을 잘못 연결해도 1샷은 통과할 수 있습니다.', '4샷은 새 요구 사항입니다. 리팩터링 전부터 가능했던 주문의 동작을 먼저 확인하세요.']
  }
];
