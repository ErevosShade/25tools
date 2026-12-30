export function FolderArt() {
  return (
    <svg className="folder-art" aria-hidden="true" viewBox="0 0 292 162" fill="none">
      <defs>
        <linearGradient id="folder-paper" x2=".18" y2="1">
          <stop stopColor="#ffe89a" />
          <stop offset="1" stopColor="#f5bd48" />
        </linearGradient>
      </defs>
      <g stroke="#191611" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M74 142 60 55Q58 46 68 45l38-2q5 0 10 6l6 7 93-4q9 0 9 9l-6 79q0 9-10 10l-123 2q-9 0-11-10Z" fill="#d6932f" />
        <g className="folder-files">
          <g transform="rotate(-19 100 82)">
            <rect x="63" y="32" width="76" height="93" rx="7" fill="#fff8e9" />
            <rect x="71" y="41" width="60" height="63" rx="3" fill="#98c5f5" />
            <circle cx="88" cy="56" r="7" fill="#ffdf78" strokeWidth="2" />
            <path d="m71 80 16-13 15 10 15-23 14 14v34q0 2-2 2H74q-3 0-3-3Z" fill="#85c79a" strokeWidth="2" />
            <path d="m73 88 22-8 10 7 17-13" stroke="#418269" strokeWidth="2" />
          </g>
          <g transform="rotate(5 150 55)">
            <path d="M111 99V19q0-8 8-8h52l20 19v69Z" fill="#c5b4f1" />
            <path d="M171 11v14q0 5 6 5h14" fill="#efe4ff" />
            <path d="m135 40-11 10 11 10m26-20 11 10-11 10m-9-25-9 30" strokeWidth="4.6" />
            <path d="M124 76h38m-38 10h20" opacity=".55" />
          </g>
          <g transform="rotate(17 199 84)">
            <path d="M173 122V45q0-9 8-9h41l16 16v69Z" fill="#fa9785" />
            <path d="M222 36v12q0 4 4 4h12" fill="#ffcec0" />
            <text x="183" y="74" fontWeight="850" fontFamily="var(--font-sans)" fontSize="21" letterSpacing="-1" fill="#251d18" stroke="none">PDF</text>
            <path d="M185 82h40m-40 8h28" />
          </g>
        </g>
        <g transform="rotate(-3 148 121)">
          <path d="M73 147 56 88q-3-9 8-9h55q5 0 10 5l7 6h92q8 0 5 9l-12 46q-2 8-12 8H83q-8 0-10-6Z" fill="#ae7728" />
          <path d="M72 141 55 83q-2-9 8-9h57q5 0 10 5l6 6h92q9 0 6 9l-13 47q-2 8-12 8H83q-9 0-11-8Z" fill="url(#folder-paper)" />
          <path d="m68 108-7-25q-1-4 4-4h55m20 11h86" stroke="#fff3bd" strokeWidth="3" />
          <path d="m151 99-20 21h13l-3 16 20-22h-13l3-15Z" fill="#211d16" strokeWidth="2" />
        </g>
        <g stroke="currentColor" strokeWidth="2" fill="currentColor">
          <path d="M33 45Q31 57 21 59q10 2 12 14 1-12 12-14-11-2-12-14ZM248 12q-2 10-10 12 8 2 10 12 2-10 10-12-8-2-10-12Z" />
          <path d="M258 105v13m-6.5-6.5h13M54 16v10m-5-5h10" strokeWidth="3" />
          <path d="m31 104 12 6m-17 12 13-1m225-55 10-8m-8 21 13-1" strokeWidth="3.4" />
        </g>
      </g>
    </svg>
  );
}
