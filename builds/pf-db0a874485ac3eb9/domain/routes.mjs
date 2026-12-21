export const steps = ['중복 발견', '차이 찾기', '함수 합치기', '호출 바꾸기', '결과 검증'];
export const lessonUrl = (n) => n === 1 ? './' : '?step=' + n;
export const practiceUrl = (n = 1) => '?page=practice' + (n === 1 ? '' : '&q=' + n);
export const summaryUrl = '?page=summary';

export function readRoute(url, count) {
  const query = new URL(url).searchParams;
  const page = query.get('page') ?? 'lesson';
  const number = key => {
    const value = query.get(key) ?? '1';
    return /^[1-9][0-9]?$/.test(value) && query.getAll(key).length <= 1 ? Number(value) : 0;
  };
  if (query.getAll('page').length > 1) return { page: 'missing' };
  if (page === 'lesson' && !query.has('q')) {
    const n = number('step');
    if (n && n <= steps.length) return { page, n };
  }
  if (page === 'practice' && !query.has('step')) {
    const n = number('q');
    if (n && n <= count) return { page, n };
  }
  if (page === 'summary' && !query.has('step') && !query.has('q')) return { page };
  return { page: 'missing' };
}
