export function MacawWings() {
  return <g>
    <path d="M97 114Q124 127 151 125Q138 141 111 137" fill="#2785c5" />
    <path d="M98 118Q118 136 142 139Q119 149 101 136" fill="#e84d42" />
    {[false,true].map(right => (
      <g key={String(right)} transform={right ? "translate(160 0) scale(-1 1)" : undefined}>
        <ellipse cx="63" cy="136" rx="12" ry="5" fill="#f5ae42" />
        <path d="M60 91Q23 86 21 134Q48 134 60 91" fill="#2368ae" />
        <path d="M57 91Q23 85 23 124Q49 123 57 91" fill="#12aaa4" />
        <path d="M58 91Q23 84 27 114Q53 114 58 91" fill="#ffcf4d" />
      </g>
    ))}
  </g>;
}

export function MacawCheeks() {
  return <g fill="#ffefd8">
    <ellipse cx="57" cy="78" rx="19" ry="20" />
    <ellipse cx="103" cy="78" rx="19" ry="20" />
    <path d="M50 84l6 3m-4 2 5 2m53-7-6 3m4 2-5 2" fill="none" stroke="#eaa48c" strokeWidth="2" strokeLinecap="round" />
  </g>;
}

export function MacawBeak() {
  return <g>
    <path d="M67 83Q79 113 93 83" fill="#283449" />
    <path d="M65 85Q67 64 88 75Q98 82 83 96Q82 85 65 85" fill="#ffbf43" />
    <path d="M71 79Q75 75 81 76" fill="none" stroke="#fff0af" strokeWidth="3" strokeLinecap="round" />
  </g>;
}
