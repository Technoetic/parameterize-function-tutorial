import { icon } from './icons.mjs';

export function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function highlight(source) {
  const pattern = /(\/\/.*)|("[^"]*")|\b(function|return|const|if|else|true|false)\b|\b(\d+)\b|\b([a-zA-Z]+)(?=\()|\b(shots|rate|copies|minutes)\b/g;
  return escapeText(source).replace(pattern, (token, comment, string, keyword, number, fn) => {
    const kind = comment ? 'comment' : string ? 'string' : keyword ? 'keyword'
      : number ? 'number' : fn ? 'fn' : 'param';
    return `<span class="syn-${kind}">${token}</span>`;
  });
}

// Source text remains copyable, independent of the line number gutter.
export function codeBlock(source, { name = 'espresso.js', range = [], compact = false, mark = '' } = {}) {
  const lines = source.split('\n').map((line, i) => {
    const focus = range.includes(i + 1) ? ' focus-line' : '';
    let html = highlight(line);
    if (mark === 'argument') html = html.replace(/(\* )(<span class="syn-number">[123]<\/span>)/, '$1<mark>$2</mark>');
    if (mark === 'param') html = html.replaceAll('<span class="syn-param">shots</span>', '<mark>shots</mark>');
    if (mark === 'blank') html = html.replaceAll('___', '<mark>___</mark>');
    return `<span class="code-line${focus}" data-line="${i + 1}">${html}</span>`;
  }).join('\n');
  return `<div class="code-panel ${compact ? 'compact' : ''}">
    <div class="code-header"><span class="file"><b aria-hidden="true">JS</b>${escapeText(name)}</span>
      <button type="button" class="icon-button copy" aria-label="${escapeText(name)} 코드 복사" title="코드 복사">${icon('copy',17)}</button>
    </div>
    <pre tabindex="0" aria-label="${escapeText(name)} 자바스크립트 코드"><code>${lines}</code></pre>
  </div>`;
}

export function codeTextOf(panel) {
  return Array.from(panel.querySelectorAll('.code-line'), el => el.textContent).join('\n');
}
