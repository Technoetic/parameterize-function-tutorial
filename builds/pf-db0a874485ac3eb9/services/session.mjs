const key = 'technoetic:parameterize-function:tab:v1';
const options = [-1, 0, 1, 2];
export function blank() {
  return {
    version: 1,
    theme: 'light',
    shots: 1, difference: -1, parameter: -1, replaced: [0, 0, 0],
    mistake: false, answers: [-1, -1, -1, -1, -1]
  };
}

function listOf(xs, count, allowed) {
  return Array.isArray(xs) && xs.length === count && xs.every(x => allowed.includes(x));
}

export function validRecord(value) {
  return value?.version === 1 && ['light', 'dark'].includes(value.theme)
    && [1, 2, 3].includes(value.shots) && options.includes(value.difference)
    && options.includes(value.parameter) && listOf(value.replaced, 3, [0, 1, 2, 3])
    && typeof value.mistake === 'boolean' && listOf(value.answers, 5, options);
}

// This anonymous lesson stores fixed choices synchronously per tab. No account,
// shared localStorage, free text, request queue or asynchronous remote save.
export class Session {
  constructor(store = () => window.sessionStorage) {
    this.open = store;
    this.dirty = false;
    this.saving = false;
    this.readable = true;
    this.state = blank();
    try {
      const raw = this.open().getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (!validRecord(parsed)) throw new TypeError('Unsupported record');
        this.state = parsed;
      }
    } catch {
      this.readable = false;
    }
  }

  save() {
    this.dirty = true;
    this.saving = true;
    try {
      if (!validRecord(this.state)) return false;
      const current = this.open().getItem(key);
      if (current !== null && !validRecord(JSON.parse(current))) return false;
      this.open().setItem(key, JSON.stringify(this.state));
      this.readable = true;
      this.dirty = false;
      return true;
    } catch {
      return false;
    } finally {
      this.saving = false;
    }
  }
}
