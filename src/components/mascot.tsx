import { mascotNames, type MascotSpecies } from "@/domain/mascots";

export function Mascot({ animal, className = "", name, items = [] }: { animal: MascotSpecies; className?: string; name?: string; items?: readonly string[] }) {
  const cat = animal === "cat";
  const rabbit = animal === "rabbit";
  const alligator = animal === "alligator";
  const body = cat ? "#d3b58d" : rabbit ? "#e6d8ce" : alligator ? "#79a581" : "#c9956a";
  const face = cat ? "#e4cba9" : rabbit ? "#f2e8de" : alligator ? "#a0c59a" : "#ddb38b";
  const newOutfit = items.some(item => ["hoodie_lavender", "raincoat_yellow", "pajamas_stars", "dress_sunflower"].includes(item));
  const sweater = items.includes("sweater_sage") ? "#81a58a" : items.includes("sweater_rose") ? "#c88c94" : null;
  return <svg viewBox="0 0 160 160" role="img" aria-label={`Mascote ${mascotNames[animal].toLocaleLowerCase("pt-BR")}${name ? ` de ${name}` : ""}`} className={className}>
    <ellipse cx="80" cy="144" rx="46" ry="7" fill="#d9dfcd" />
    {rabbit && <circle cx="119" cy="124" r="12" fill="#f2e8de" />}
    {alligator && <><path d="M108 126Q138 139 146 109Q152 143 111 139" fill={body} /><path d="m124 129 3-9 6 6 4-11 6 3" fill="#47745c" /></>}
    <path d="M46 134 Q38 90 80 87 Q122 90 114 134Z" fill={body} />
    {sweater && <><path d="M48 101Q80 90 112 101L118 130H42Z" fill={sweater} /><path d="M57 129V113M103 129V113" stroke="#ffffff66" strokeWidth="2" /><path d="M72 123q8-12 16 0q-8 11-16 0" fill="#fff5df" /></>}
    {items.includes("overalls") && <><path d="M49 108H111L113 134H47Z" fill="#6587a2" /><path d="M60 98V120M100 98V120" stroke="#6587a2" strokeWidth="8" /><rect x="68" y="115" width="24" height="14" rx="4" fill="#88a5ba" /><circle cx="60" cy="113" r="2" fill="#ead393" /><circle cx="100" cy="113" r="2" fill="#ead393" /></>}
    {items.includes("hoodie_lavender") && <><path d="M45 103Q80 87 115 103L119 134H41Z" fill="#a89bc2" /><path d="M66 119Q80 113 94 119V129H66Z" fill="#c6badd" /><path d="M73 104V113M87 104V113" stroke="#fff5df" strokeWidth="2" /></>}
    {items.includes("raincoat_yellow") && <><path d="M49 100Q80 91 111 100L121 134H39Z" fill="#eacb77" /><path d="M80 101V134M66 104L80 115L94 104" fill="none" stroke="#b28b47" strokeWidth="2" /><circle cx="85" cy="122" r="2" fill="#b28b47" /></>}
    {items.includes("pajamas_stars") && <><path d="M47 101Q80 91 113 101L116 134H44Z" fill="#7089ad" /><path d="m60 113 2-5 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3Zm31 10 2-5 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3Z" fill="#fff0b3" /></>}
    {items.includes("dress_sunflower") && <><path d="M58 99H102L120 134H40Z" fill="#d8a58e" /><path d="M60 101H100M55 117H105" stroke="#edc4aa" strokeWidth="3" /><circle cx="80" cy="118" r="8" fill="#f2d77f" /><circle cx="80" cy="118" r="3" fill="#a67f66" /></>}
    <path d="M63 134V116M97 134V116" stroke="#967459" strokeWidth="3" strokeLinecap="round" />
    {cat ? <path d="M36 68 38 22 65 42M95 42 122 22 124 68" fill={body} stroke="#967459" strokeWidth="3" /> : rabbit ? <><ellipse cx="53" cy="32" rx="12" ry="30" fill={body} transform="rotate(-12 53 32)" /><ellipse cx="107" cy="32" rx="12" ry="30" fill={body} transform="rotate(12 107 32)" /><ellipse cx="53" cy="28" rx="5" ry="20" fill="#dbb4b7" transform="rotate(-12 53 32)" /><ellipse cx="107" cy="28" rx="5" ry="20" fill="#dbb4b7" transform="rotate(12 107 32)" /></> : alligator ? <><path d="m49 48 7-18 14 12 10-20 10 20 14-12 7 18" fill="#47745c" /><circle cx="57" cy="51" r="18" fill={face} /><circle cx="103" cy="51" r="18" fill={face} /></> : <><ellipse cx="37" cy="69" rx="17" ry="34" fill="#8d6147" transform="rotate(16 37 69)" /><ellipse cx="123" cy="69" rx="17" ry="34" fill="#8d6147" transform="rotate(-16 123 69)" /></>}
    <rect x="35" y="38" width="90" height="69" rx="33" fill={face} />
    {items.includes("sun_hat") && <><path d="M48 40Q50 9 80 9Q110 9 112 40" fill="#e7ca89" /><path d="M33 40Q80 27 127 40Q121 51 80 48Q39 51 33 40" fill="#e7ca89" /><path d="M49 32Q80 26 111 32" stroke="#a67f66" strokeWidth="6" /></>}
    {items.includes("party_hat") && <><path d="M55 42L81 3L105 42Z" fill="#bf969e" /><path d="M63 29L93 22M60 38L99 29" stroke="#f5d99b" strokeWidth="4" /><circle cx="81" cy="5" r="5" fill="#eacb83" /></>}
    {items.includes("beret_sage") && <><ellipse cx="80" cy="30" rx="39" ry="16" fill="#6f927d" transform="rotate(-8 80 30)" /><path d="M49 42H111" stroke="#47745c" strokeWidth="6" strokeLinecap="round" /><path d="M80 16V10" stroke="#47745c" strokeWidth="4" strokeLinecap="round" /></>}
    {items.includes("beanie_rose") && <><path d="M49 41Q49 10 80 10Q111 10 111 41Z" fill="#c88c94" /><path d="M61 31V21M73 30V17M87 30V17M99 31V21" stroke="#e6b9bd" strokeWidth="3" /><rect x="45" y="33" width="70" height="13" rx="6" fill="#b77b84" /><circle cx="80" cy="9" r="7" fill="#e6b9bd" /></>}
    {alligator ? <><rect x="29" y="76" width="102" height="29" rx="14" fill="#bbd3a4" /><path d="M43 93Q80 107 117 93" fill="none" stroke="#47745c" strokeWidth="2" /><path d="m52 97 4 7 4-5m40 0 4 5 4-7" fill="#fff5df" /><circle cx="49" cy="84" r="2" fill="#47745c" /><circle cx="111" cy="84" r="2" fill="#47745c" /></> : <ellipse cx="80" cy="87" rx="22" ry="15" fill="#f7e9d5" />}
    <path d="M56 70q5-6 10 0m28 0q5-6 10 0" stroke="#433a31" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    {!alligator && <><path d="m75 80 5 5 5-5Z" fill={rabbit ? "#c88c94" : "#584337"} /><path d="M80 85v5m-7 0q7 7 14 0" fill="none" stroke="#584337" strokeWidth="2" strokeLinecap="round" />{rabbit && <><path d="M76 94H84V101H76Z" fill="white" /><path d="M80 95V100" stroke="#d6c8bd" /><circle cx="48" cy="83" r="6" fill="#e6b9bd" /><circle cx="112" cy="83" r="6" fill="#e6b9bd" /></>}</>}
    {!newOutfit && <><path d="m50 107 30 11 30-11-10 19H60Z" fill={cat ? "#47745c" : "#b77f73"} />
    <circle cx="80" cy="119" r="5" fill="#e9c977" /></>}
  </svg>;
}
