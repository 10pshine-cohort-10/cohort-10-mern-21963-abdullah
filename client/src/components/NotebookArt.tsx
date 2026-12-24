import type { ReactElement } from 'react';

export function NotebookArt(): ReactElement {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true">
      <rect x="62" y="26" width="180" height="210" rx="14" fill="#2f5d50" />
      <rect x="78" y="26" width="164" height="210" rx="10" fill="#fffdf8" />
      <g stroke="#c9d5cc" strokeWidth="6" strokeLinecap="round">
        <path d="M108 78h104M108 108h104M108 138h80M108 168h96M108 198h60" />
      </g>
      <g stroke="#213f37" strokeWidth="5" strokeLinecap="round">
        <path d="M70 60h18M70 96h18M70 132h18M70 168h18M70 204h18" />
      </g>
      <g transform="rotate(35 252 150)">
        <rect x="244" y="70" width="18" height="130" rx="4" fill="#e0a458" />
        <path d="M244 200h18l-9 24z" fill="#f1dcc0" />
        <path d="M250 216h6l-3 8z" fill="#252b28" />
      </g>
    </svg>
  );
}
