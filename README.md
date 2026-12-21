# 리팩토링 카페 · 함수 매개변수화

**[튜토리얼 시작](https://technoetic.github.io/parameterize-function-tutorial/)**　·　[연습 문제](https://technoetic.github.io/parameterize-function-tutorial/?page=practice)　·　[핵심 정리](https://technoetic.github.io/parameterize-function-tutorial/?page=summary)　·　[A4 한 장 PDF](https://technoetic.github.io/parameterize-function-tutorial/summary.pdf)

<a href="https://technoetic.github.io/parameterize-function-tutorial/"><img src="assets/espresso.png" width="520" alt="창가의 초록색 에스프레소 머신과 하트가 그려진 커피잔"></a>

이 카페의 에스프레소는 한 샷에 30 mL입니다. 처음에는 1샷, 2샷, 3샷을 주문할 때마다 서로 다른 함수를 부릅니다. 세 함수가 하는 일은 같고, 달라지는 값은 샷 수 하나입니다.

```js
function espresso(shots) {
  return 30 * shots;
}

espresso(2); // 60 mL
```

`shots`는 값을 받는 자리에 붙인 이름인 **매개변수**입니다. `espresso(2)`의 `2`는 실제로 건넨 **인자**입니다.

## 약 5분 동안 해 볼 일

| 단계 | 직접 해 보는 일 |
| --- | --- |
| [1. 중복 발견](https://technoetic.github.io/parameterize-function-tutorial/) | 샷 수를 바꾸며 호출되는 함수와 추출량을 비교합니다. |
| [2. 차이 찾기](https://technoetic.github.io/parameterize-function-tutorial/?step=2) | 같은 계산에서 주문마다 달라지는 부분을 찾습니다. |
| [3. 함수 합치기](https://technoetic.github.io/parameterize-function-tutorial/?step=3) | 식의 빈칸에 샷 수를 받을 매개변수를 넣습니다. |
| [4. 호출 바꾸기](https://technoetic.github.io/parameterize-function-tutorial/?step=4) | 기존 호출을 하나씩 옮기고 선택한 인자가 맞는지 확인합니다. |
| [5. 결과 검증](https://technoetic.github.io/parameterize-function-tutorial/?step=5) | 기존 함수와 새 함수를 실행합니다. 틀린 호출을 확인하거나 일부러 오류를 넣고 고칩니다. |

기존 세 주문이 계속 30·60·90 mL로 나오는지 확인합니다. 4샷 주문을 메뉴에 추가하는 일은 별도 기능입니다. 연습 문제 5개에는 인쇄 비용, 시간 단위, 서로 다른 책임을 구분하는 사례가 포함되어 있습니다.

[마틴 파울러의 Parameterize Function](https://refactoring.com/catalog/parameterizeFunction.html)과 [Remove Flag Argument](https://refactoring.com/catalog/removeFlagArgument.html)를 참고했습니다. 카페 이야기와 실습 코드는 이 튜토리얼을 위해 새로 작성했습니다.

## 로컬 실행

Node.js 22 이상을 사용합니다. npm 패키지 설치는 필요하지 않습니다.

```sh
npm test
npm start
```

브라우저에서 [로컬 튜토리얼](http://127.0.0.1:8924/parameterize-function-tutorial/)을 엽니다. 다른 포트를 쓸 때는 `npm start -- 9000`처럼 지정합니다. `npm run build`는 `dist/`에 정적 파일을 만듭니다.

## 구조와 저장 범위

- `src/domain`에 원래 함수와 새 함수, 비교 로직, 연습 문제, URL 규칙이 있습니다. 함수 소스를 그대로 표시하고 같은 함수를 테스트에 사용합니다.
- `src/screens`는 학습 단계, 연습 문제, 요약 화면을 만듭니다. `src/services`는 화면 이동, 탭 상태, 배포 버전 확인을 담당합니다.
- `styles`의 토큰, 기본 스타일, 각 화면, 반응형, 인쇄 규칙을 빌드 시 합칩니다.
- 이 앱은 계정이나 분석 도구 없이 작동합니다. 테마와 고른 답은 브라우저의 현재 탭에만 저장합니다. 탭을 닫으면 진행 내용이 사라질 수 있습니다. 저장이 실패하면 안내하고 현재 화면의 선택을 유지합니다.
- 실행 중인 빌드와 새 버전이 다르면 다음 안전한 이동에서 목적지를 새 문서로 엽니다. GitHub Pages의 HTTP 캐시 정책은 호스팅 서비스에서 정합니다. 버전 조회와 문서 전환에는 새 요청 주소를 사용하고 스크립트와 스타일은 빌드마다 다른 경로를 사용합니다.

## 배포 전 확인

`main`에는 소스를, GitHub Pages의 `gh-pages` 브랜치 루트에는 빌드 결과를 둡니다. 새 릴리스는 빈 출력 디렉터리에서 만들고 이전 빌드의 `builds/`와 `static/`를 보존합니다. `assets.json`에서 현재 빌드의 정적 자산 목록과 SHA-256을 확인할 수 있습니다. `summary.pdf`는 핵심 정리 화면을 A4로 인쇄한 파일이므로 내용을 바꿀 때 함께 갱신합니다.

열린 탭을 시험하려면 Python 3.12, 실행 중인 Aside와 네이티브 CLI, [webapp7 캐시 검증 도구 v0.6.0](https://github.com/Technoetic/webapp7/tree/v0.6.0/cachekit)이 필요합니다.

```sh
node scripts/verify-cache.mjs /path/to/webapp7
```

위 명령은 두 개의 로컬 빌드를 만들어 JS와 CSS의 해시를 고정하고, 첫 단계와 두 번째 단계 사이의 이동과 롤백을 검증합니다. 실제 GitHub Pages의 전파 상태와 다른 기기의 동작은 별도로 확인해야 합니다.

## 자산과 저작권 표시

- 배포 감지 코드는 [webapp7 v0.6.0의 update.mjs](https://github.com/Technoetic/webapp7/blob/v0.6.0/cachekit/runtime/update.mjs)를 GitHub Pages에 맞게 수정했습니다. [MIT 고지](licenses/webapp7.txt)
- 본문용 Cafe Text는 Pretendard 1.3.9의 사용 글자를 추려 이름을 바꾼 가변 글꼴입니다. 코드용 글꼴은 JetBrains Mono입니다. [본문 글꼴 OFL](licenses/pretendard.txt) · [코드 글꼴 OFL](licenses/jetbrains-mono.txt)
- [카페 일러스트](assets/espresso.png)는 OpenAI 내장 이미지 생성 도구로 제작했습니다. [생성 프롬프트](artwork/espresso-prompt.txt)
