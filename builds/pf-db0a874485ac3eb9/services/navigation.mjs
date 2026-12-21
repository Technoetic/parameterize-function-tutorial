import { createUpdateGuard } from './update.mjs';

// Calls into the router are the sole owner of a URL transition. A slower
// version check must not commit the destination of a previous click.
export class Navigation {
  constructor(build, session, show, notice, host = window) {
    this.show = show;
    this.notice = notice;
    this.host = host;
    this.session = session;
    this.attempt = 0;
    this.pending = null;
    this.guard = createUpdateGuard({
      build,
      host,
      versionURL: new URL('./version.json', host.location.href).pathname,
      isDirty: () => session.dirty,
      isSaving: () => session.saving,
      notify: state => this.notify(state),
      timeout: 3000
    });
    this.pop = () => {
      void this.go(this.host.location.href, true);
    };
    host.addEventListener('popstate', this.pop);
    this.restore = e => {
      if (!e.persisted) return;
      this.attempt++;
      this.pending = null;
      this.last = 'current';
      this.notice('current', false);
      this.show(false);
    };
    host.addEventListener('pageshow', this.restore);
  }

  notify(state) {
    // A passive focus check must not hide an outstanding failed navigation.
    if (this.pending && ['unavailable', 'protected', 'stale-entry', 'storage-unavailable'].includes(this.last)
        && ['current', 'pending'].includes(state)) return;
    this.last = state;
    this.notice(state, Boolean(this.pending));
  }

  async go(target, history = false) {
    const ticket = ++this.attempt;
    const href = new URL(target, this.host.location.href).href;
    this.pending = { href, history };
    this.last = 'checking';
    this.notice('checking', true);
    const mode = await this.guard.navigate(href, { replace: history });
    if (ticket !== this.attempt || mode === 'cancelled' || mode === 'document') return;
    if (mode === 'client') {
      this.commit(href, history);
    } else if (history) {
      // The browser already changed the history index. Keep in-memory state
      // and the rendered route synchronized even when offline or protected.
      this.pending = null;
      this.show(true);
      this.notice(mode, false);
    }
  }

  commit(href, history) {
    if (!history && href !== this.host.location.href) this.host.history.pushState(null, '', href);
    this.pending = null;
    this.last = 'current';
    this.notice('current', false);
    this.show(!history);
  }

  retry() {
    if (this.pending) return this.go(this.pending.href, this.pending.history);
    return this.guard.check();
  }

  stayInVersion() {
    if (this.pending && !this.session.saving) {
      ++this.attempt;
      this.commit(this.pending.href, this.pending.history);
    }
  }

  dispose() {
    this.attempt++;
    this.guard.dispose();
    this.host.removeEventListener('popstate', this.pop);
    this.host.removeEventListener('pageshow', this.restore);
  }
}
