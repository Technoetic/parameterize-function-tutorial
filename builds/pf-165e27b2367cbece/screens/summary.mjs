import { beforeCode, afterCode, checkCode, compareCode, espresso } from '../domain/espresso.mjs';
import { practiceUrl } from '../domain/routes.mjs';
import { icon } from '../ui/icons.mjs';
import { codeBlock } from '../ui/code.mjs';

export class SummaryScreen {
  title = '핵심 정리 · 함수 매개변수화';

  render() {
    return `<div class="intro"><div>
        <h1>핵심 정리 <span lang="en">Parameterize Function</span></h1>
        <p>같은 계산을 한 곳에 두고, 달라지는 값에 이름을 붙여 호출하는 쪽에서 넘깁니다.</p>
      </div>
      <button type="button" data-print class="small-btn">${icon('note',17)}인쇄 / PDF</button>
    </div>
    <article class="summary">
      <div class="pair">
        <section><h2>변경 전 <small>샷마다 별도 함수</small></h2>${codeBlock(beforeCode, { name: 'before.js' })}</section>
        <section><h2>변경 후 <small>샷 수를 인자로 전달</small></h2>${codeBlock(afterCode, { name: 'after.js', mark: 'param' })}
          <p class="vocab"><code>shots</code>는 함수 정의에 쓰는 <b>매개변수</b>예요. <code>espresso(2)</code>에서 실제로 건넨 <code>2</code>는 <b>인자</b>예요.</p></section>
      </div>
      <div class="takeaways">
        <section><h2>안전하게 바꾸는 순서</h2>
          <ol>
            <li>기존 동작을 테스트로 남기고 함수 본문을 비교합니다.</li>
            <li>같은 위치에서 바뀌는 값을 찾아 의미와 단위가 드러나는 이름을 붙입니다.</li>
            <li>새 함수를 만들고 한 번에 하나씩 호출을 옮기며 결과와 부수 효과를 확인합니다.</li>
            <li>모든 호출이 옮겨졌는지 확인하고 기존 함수를 삭제합니다. 외부에 공개된 함수라면 호환을 위해 기존 함수에서 새 함수를 호출할 수도 있습니다.</li>
          </ol>
        </section>
        <section><h2>합치기 전 판단 기준</h2>
          <p><b>같은 계산, 다른 값.</b> 한 샷을 30 mL로 정한 이 예시에서 1·2·3샷의 계산은 같습니다. 이미 가능한 세 주문의 결과를 지키는 것이 이번 리팩터링의 범위입니다.</p>
          <p><b>새 요구 사항.</b> <code>espresso(4)</code>로 ${espresso(4)} mL도 계산할 수 있지만 4샷 메뉴 도입은 별도 기능입니다. 입력 범위와 예상 결과를 따로 정해야 합니다.</p>
          <p><b>서로 다른 책임.</b> 미리보기와 발송을 <code>run(true)</code> 같은 호출 하나로 묶으면 의도가 모호해집니다. 이럴 때는 각각의 이름을 유지하세요.</p>
        </section>
      </div>
      <details>
        <summary>전체 실행 코드와 세 가지 비교 테스트</summary>
        <p>복사한 코드를 자바스크립트 파일로 저장해 Node.js로 실행할 수 있어요. 세 결과가 같으면 배열만 출력됩니다.</p>
        ${codeBlock(checkCode, { name: 'verify.js' })}
      </details>
      <section class="print-check">
        <h2>세 주문의 결과 비교</h2>
        <p>위의 함수 정의에 이어서 실행하세요. 기존 결과와 일치하면 오류 없이 배열이 출력됩니다.</p>
        <pre>${compareCode}</pre>
      </section>
      <section class="source">
        <h2>원문과 예제</h2>
        <p>마틴 파울러의 리팩터링 카탈로그에서 원리를 가져왔습니다. 카페 장면과 자바스크립트 실습은 이 튜토리얼을 위해 새로 구성했습니다.</p>
        <div class="sources">
          <a href="https://refactoring.com/catalog/parameterizeFunction.html" target="_blank" rel="noopener noreferrer">Parameterize Function ${icon('external',15)}</a>
          <a href="https://refactoring.com/catalog/removeFlagArgument.html" target="_blank" rel="noopener noreferrer">Remove Flag Argument ${icon('external',15)}</a>
        </div>
      </section>
      <div class="actions">
        <a data-route class="text-btn" href="${practiceUrl()}">${icon('pen',18)}연습 문제</a>
        <a data-route class="primary" href="./">튜토리얼 돌아가기 ${icon('arrow',18)}</a>
      </div>
    </article>`;
  }
}

export class MissingScreen {
  title = '페이지를 찾지 못했습니다';
  render() {
    return `<section class="fallback"><h1>없는 학습 주소입니다.</h1><p>첫 단계에서 다시 시작할 수 있어요.</p><a data-route href="./" class="primary">처음으로 ${icon('arrow')}</a></section>`;
  }
}
