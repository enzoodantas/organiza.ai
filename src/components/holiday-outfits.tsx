export function HolidayOutfit({ item, showHat }: { item: string; showHat: boolean }) {
  if (item === "sailor_set") return (
    <g data-outfit={item}>
      <path d="M49 99Q80 90 111 99L121 134H39Z" fill="#20466c" />
      <path d="M49 101L80 122L111 101M42 128H118" fill="none" stroke="#fff4da" strokeWidth="5" />
      <path d="M69 113L80 117L91 113V124L80 120L69 124Z" fill="#ea6452" />
      <circle cx="80" cy="118" r="4" fill="#f7ca65" />
      {showHat && <g data-headwear={item}>
        <path d="M44 34C15 3 145 3 116 34Z" fill="#fffbee" stroke="#3c6185" strokeWidth="2" />
        <path d="M44 31Q80 24 116 31V43Q80 36 44 43Z" fill="#20466c" />
        <circle cx="80" cy="10" r="6" fill="#ea6452" />
        <path d="M80 17V27M76 20H84M73 23Q80 31 87 23" fill="none" stroke="#b48b39" strokeWidth="2" />
      </g>}
    </g>
  );

  if (item === "christmas_set") return (
    <g data-outfit={item}>
      <path d="M49 98H111L121 135H39Z" fill="#bd3943" />
      <path d="M80 104V134M39 134H121" stroke="#fff4dc" strokeWidth="8" strokeLinecap="round" />
      <path d="M43 123H117" stroke="#473934" strokeWidth="8" />
      <rect x="72" y="118" width="16" height="10" rx="2" fill="none" stroke="#f8c359" strokeWidth="3" />
      <path d="M49 103Q80 115 111 103" fill="none" stroke="#276149" strokeWidth="8" strokeLinecap="round" />
      <circle cx="80" cy="111" r="5" fill="#f9ca54" />
      {showHat && <g data-headwear={item}>
        <path d="M40 41Q70 -24 124 27L97 22L118 42Z" fill="#ce404b" />
        <path d="M40 42Q80 32 120 42" stroke="#f2dfc0" strokeWidth="15" strokeLinecap="round" fill="none" />
        <path d="M40 41Q80 31 120 41" stroke="#fff9e9" strokeWidth="12" strokeLinecap="round" fill="none" />
        <circle cx="123" cy="26" r="10" fill="#fff9e9" stroke="#f2dfc0" />
      </g>}
    </g>
  );

  return (
    <g data-outfit={item}>
      <path d="M48 99H112L132 139Q80 150 28 139Z" fill="#493982" />
      <path d="M70 103L48 141Q80 148 112 141L90 103Z" fill="#9679c9" />
      <path d="M45 101L80 116L115 101M30 138Q80 150 130 138" stroke="#f4c970" strokeWidth="3" fill="none" />
      <path d="M80 106L83 112L90 113L85 118L86 125L80 122L74 125L75 118L70 113L77 112Z" fill="#ffdf85" />
      <path d="M47 117l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM109 113l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff2c7" />
      {showHat && <g data-headwear={item}>
        <path d="M43 43L76 6Q84 0 110 12L90 15L119 44Z" fill="#554191" />
        <path d="M55 31Q80 25 107 31" fill="none" stroke="#f7cd70" strokeWidth="6" />
        <ellipse cx="80" cy="42" rx="53" ry="8" fill="#7861b4" />
        <path d="M78 10A9 9 0 1 0 88 22Q74 24 78 10M108 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffe693" />
      </g>}
    </g>
  );
}
