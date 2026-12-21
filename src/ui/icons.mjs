// Compact, consistent strokes for navigation and status controls.
const paths = {
  book: '<path d="M12 6.2C9.3 4.4 6.3 4 2 4.3v14.4c4.1-.5 7.1-.2 10 1.4 2.9-1.6 5.9-1.9 10-1.4V4.3c-4.3-.3-7.3.1-10 1.9Zm0 0v13.4"/>',
  pen: '<path d="M14.8 5.6 18 2.5a1.8 1.8 0 0 1 2.6 0l1 1a1.9 1.9 0 0 1 0 2.6L10 17.6l-4.8 1.2 1.2-4.9L14.8 5.6Zm0 0 3.6 3.6M3 22h18"/>',
  note: '<path d="M13.5 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8.5Zm0 0v6.5H20M8 12h8m-8 4h6"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.13c-3.2.69-3.85-1.34-3.85-1.34-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.69 1.24 3.34.95.1-.74.4-1.24.73-1.52-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.09-.12-.29-.52-1.45.11-3.05 0 0 .97-.31 3.15 1.18A11 11 0 0 1 12 6.28c.98 0 1.95.13 2.87.39 2.18-1.49 3.14-1.18 3.14-1.18.63 1.6.24 2.76.12 3.05.74.8 1.19 1.83 1.19 3.09 0 4.43-2.7 5.41-5.27 5.7.41.36.78 1.05.78 2.13v3.09c0 .3.21.66.79.55A11.4 11.4 0 0 0 12 .9Z"/>',
  moon: '<path d="M20.9 13A9 9 0 0 1 11 3a9.1 9.1 0 1 0 9.9 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20"/>',
  arrow: '<path d="M4 12h16m-6.5-6.5L20 12l-6.5 6.5"/>',
  back: '<path d="M20 12H4m6.5-6.5L4 12l6.5 6.5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  no: '<path d="m6 6 12 12M18 6 6 18"/>',
  hint: '<path d="M9 18v-1.5c0-2.5-4-4.1-4-8a7 7 0 1 1 14 0c0 3.9-4 5.5-4 8V18H9Zm1.5 3.5h3M12 18v-6m-2-2 2 2 2-2"/>',
  external: '<path d="M14 3h7v7M21 3 11 13m-1-9H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5"/>',
  reset: '<path d="M3.5 4.5v6h6M4 10a8.5 8.5 0 1 1 .4 6"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.5 2.2"/>',
  cup: '<path d="M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2"/>',
  bug: '<path d="M6 12a6 6 0 1 1 12 0v4a6 6 0 0 1-12 0Zm0 0h12m-6 0v10M8 2l2 4m6-4-2 4M3 8l3 2m-4 4h4m-3 6 3-2M21 8l-3 2m4 4h-4m3 6-3-2"/>'
};

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" class="icon" viewBox="0 0 24 24" fill="none"
    aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
    stroke-linejoin="round">${paths[name]}</svg>`;
}

export function beanCount(count) {
  const bean = `<svg width="18" height="21" viewBox="0 0 18 21" aria-hidden="true">
    <g transform="rotate(36 9 10.5)">
      <ellipse cx="9" cy="10.5" rx="6.6" ry="9" fill="#8d5532" stroke="#53311e" stroke-width="1.4"/>
      <path d="M9 2C4 8 14 11 9 19" stroke="#ffdaa1" fill="none" stroke-width="1.45"/>
      <path d="M5 6 4.5 8" stroke="#d99058" stroke-width="1.6" stroke-linecap="round"/>
    </g></svg>`;
  return `<span class="beans">${bean.repeat(count)}</span>`;
}
