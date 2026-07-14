export function FlagGlyph(): JSX.Element {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path
        d="M2 2v9M2 2l8-1v4l-8 1"
        fill="none"
        stroke="#ff0000"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MineGlyph(): JSX.Element {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="3" fill="#000000" />
      <line x1="6" y1="1" x2="6" y2="2" stroke="#000000" strokeWidth="1" />
      <line x1="6" y1="10" x2="6" y2="11" stroke="#000000" strokeWidth="1" />
      <line x1="1" y1="6" x2="2" y2="6" stroke="#000000" strokeWidth="1" />
      <line x1="10" y1="6" x2="11" y2="6" stroke="#000000" strokeWidth="1" />
      <line x1="2" y1="2" x2="2.7" y2="2.7" stroke="#000000" strokeWidth="1" />
      <line x1="9.3" y1="9.3" x2="10" y2="10" stroke="#000000" strokeWidth="1" />
      <line x1="10" y1="2" x2="9.3" y2="2.7" stroke="#000000" strokeWidth="1" />
      <line x1="2.7" y1="9.3" x2="2" y2="10" stroke="#000000" strokeWidth="1" />
    </svg>
  );
}

export function WrongFlagGlyph(): JSX.Element {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      {/* Flag */}
      <path
        d="M2 2v9M2 2l8-1v4l-8 1"
        fill="none"
        stroke="#ff0000"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* X overlay */}
      <line x1="6" y1="4" x2="10" y2="8" stroke="#ff0000" strokeWidth="1.5" />
      <line x1="10" y1="4" x2="6" y2="8" stroke="#ff0000" strokeWidth="1.5" />
    </svg>
  );
}

export function NeutralFace(): JSX.Element {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#ffff00" stroke="#000000" strokeWidth="1" />
      <circle cx="8" cy="10" r="2" fill="#000000" />
      <circle cx="16" cy="10" r="2" fill="#000000" />
      <line x1="8" y1="16" x2="16" y2="16" stroke="#000000" strokeWidth="1.5" />
    </svg>
  );
}

export function WinFace(): JSX.Element {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#ffff00" stroke="#000000" strokeWidth="1" />
      <circle cx="8" cy="10" r="2" fill="#000000" />
      <circle cx="16" cy="10" r="2" fill="#000000" />
      <path
        d="M8 15Q12 19 16 15"
        fill="none"
        stroke="#000000"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LossFace(): JSX.Element {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#ffff00" stroke="#000000" strokeWidth="1" />
      <line x1="6" y1="8" x2="10" y2="12" stroke="#000000" strokeWidth="1.5" />
      <line x1="10" y1="8" x2="6" y2="12" stroke="#000000" strokeWidth="1.5" />
      <line x1="14" y1="8" x2="18" y2="12" stroke="#000000" strokeWidth="1.5" />
      <line x1="18" y1="8" x2="14" y2="12" stroke="#000000" strokeWidth="1.5" />
      <path
        d="M8 17Q12 15 16 17"
        fill="none"
        stroke="#000000"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
