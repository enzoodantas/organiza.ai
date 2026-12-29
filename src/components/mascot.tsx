import { MacawBeak, MacawCheeks, MacawWings } from "./macaw";
import { HolidayOutfit } from "./holiday-outfits";
import { mascotNames, type MascotSpecies } from "@/domain/mascots";
import { RapunzelBraid, RapunzelDress } from "./rapunzel-costume";

export function Mascot({ animal, className = "", name, items = [] }: { animal: MascotSpecies; className?: string; name?: string; items?: readonly string[] }) {
  const cat = animal === "cat";
  const rabbit = animal === "rabbit";
  const alligator = animal === "alligator";
  const fox = animal === "fox";
  const macaw = animal === "macaw";
  const set = items.find(item => ["sailor_set", "christmas_set", "starlight_set"].includes(item));
  const body = macaw ? "#ffbd41" : cat ? "#d3b58d" : rabbit ? "#e6d8ce" : alligator ? "#79a581" : fox ? "#cd8150" : "#c9956a";
  const face = macaw ? "#ef5946" : cat ? "#e4cba9" : rabbit ? "#f2e8de" : alligator ? "#a0c59a" : fox ? "#e49a60" : "#ddb38b";
  const coversPaws = items.some(item => ["dress_belle", "suit_wolverine", "mickey_classic", "dress_rapunzel"].includes(item));
  const hasHeadwear = items.some(item => ["sun_hat", "party_hat", "beret_sage", "beanie_rose", "braid_rapunzel", "mickey_ears"].includes(item));
  const sweater = items.includes("sweater_sage") ? "#81a58a" : items.includes("sweater_rose") ? "#c88c94" : null;
  return <svg viewBox="0 0 160 160" role="img" aria-label={`Mascote ${mascotNames[animal].toLocaleLowerCase("pt-BR")}${name ? ` de ${name}` : ""}`} className={className}>
    <ellipse cx="80" cy="144" rx="46" ry="7" fill="#d9dfcd" />
    {fox && <><path d="M105 129Q123 112 144 91Q154 119 139 134Q124 146 105 138Z" fill="#cd8150" /><path d="M144 91Q151 109 147 119L134 114L133 105Z" fill="#fff1d9" /></>}
    {macaw && <MacawWings />}
    {rabbit && <circle cx="119" cy="124" r="12" fill="#f2e8de" />}
    {alligator && <><path d="M108 126Q138 139 146 109Q152 143 111 139" fill={body} /><path d="m124 129 3-9 6 6 4-11 6 3" fill="#47745c" /></>}
    <path d="M46 134 Q38 90 80 87 Q122 90 114 134Z" fill={body} />
    {sweater && <g data-outfit="sweater"><path d="M48 101Q80 90 112 101L118 130H42Z" fill={sweater} /><path d="M57 129V113M103 129V113" stroke="#ffffff66" strokeWidth="2" /><path d="M72 123q8-12 16 0q-8 11-16 0" fill="#fff5df" /></g>}
    {items.includes("overalls") && <><path d="M49 108H111L113 134H47Z" fill="#6587a2" /><path d="M60 98V120M100 98V120" stroke="#6587a2" strokeWidth="8" /><rect x="68" y="115" width="24" height="14" rx="4" fill="#88a5ba" /><circle cx="60" cy="113" r="2" fill="#ead393" /><circle cx="100" cy="113" r="2" fill="#ead393" /></>}
    {items.includes("hoodie_lavender") && <><path d="M45 103Q80 87 115 103L119 134H41Z" fill="#a89bc2" /><path d="M66 119Q80 113 94 119V129H66Z" fill="#c6badd" /><path d="M73 104V113M87 104V113" stroke="#fff5df" strokeWidth="2" /></>}
    {items.includes("raincoat_yellow") && <><path d="M49 100Q80 91 111 100L121 134H39Z" fill="#eacb77" /><path d="M80 101V134M66 104L80 115L94 104" fill="none" stroke="#b28b47" strokeWidth="2" /><circle cx="85" cy="122" r="2" fill="#b28b47" /></>}
    {items.includes("pajamas_stars") && <><path d="M47 101Q80 91 113 101L116 134H44Z" fill="#7089ad" /><path d="m60 113 2-5 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3Zm31 10 2-5 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3Z" fill="#fff0b3" /></>}
    {items.includes("dress_sunflower") && <><path d="M58 99H102L120 134H40Z" fill="#d8a58e" /><path d="M60 101H100M55 117H105" stroke="#edc4aa" strokeWidth="3" /><circle cx="80" cy="118" r="8" fill="#f2d77f" /><circle cx="80" cy="118" r="3" fill="#a67f66" /></>}
    {items.includes("dress_belle") && <><path d="M59 99Q80 111 101 99L106 115H54Z" fill="#f3c853" /><ellipse cx="52" cy="107" rx="12" ry="7" fill="#ffe3a0" transform="rotate(17 52 107)" /><ellipse cx="108" cy="107" rx="12" ry="7" fill="#ffe3a0" transform="rotate(-17 108 107)" /><path d="M55 113L31 139Q80 153 129 139L105 113Z" fill="#eeb944" /><path d="M43 124Q61 142 80 122Q99 142 117 124M35 136Q80 150 125 136" stroke="#ffe59c" strokeWidth="4" fill="none" /><path d="M58 115Q80 122 102 115" fill="none" stroke="#bc8c33" strokeWidth="2" /><circle cx="80" cy="111" r="5" fill="#fff0bb" /><path d="M78 109Q85 107 83 113Q77 116 78 109" fill="#d8a440" /></>}
    {items.includes("suit_wolverine") && <><path d="M47 102Q80 92 113 102L118 134H42Z" fill="#f2ce4f" /><path d="M47 101L61 110L57 134H42ZM113 101L99 110L103 134H118Z" fill="#3f638c" /><path d="M48 109L65 116M47 117L62 123M112 109L95 116M113 117L98 123" stroke="#293e51" strokeWidth="4" /><path d="M44 131H116" stroke="#a5514c" strokeWidth="6" /><circle cx="80" cy="131" r="6" fill="#d9ad5c" stroke="#293e51" strokeWidth="2" /><path d="m77 128 6 6m0-6-6 6" stroke="#293e51" strokeWidth="2" /><ellipse cx="53" cy="140" rx="15" ry="5" fill="#3f638c" /><ellipse cx="107" cy="140" rx="15" ry="5" fill="#3f638c" /></>}
    {items.includes("mickey_classic") && <><path d="M48 102Q80 93 112 102L116 121H44Z" fill="#343333" /><path d="M46 118H114L112 135H48Z" fill="#c95f58" /><path d="M80 123V135" stroke="#9f4847" strokeWidth="2" /><ellipse cx="66" cy="125" rx="4" ry="6" fill="#f9e6bb" /><ellipse cx="94" cy="125" rx="4" ry="6" fill="#f9e6bb" /><ellipse cx="40" cy="116" rx="8" ry="10" fill="#fff1de" transform="rotate(15 40 116)" /><ellipse cx="120" cy="116" rx="8" ry="10" fill="#fff1de" transform="rotate(-15 120 116)" /><ellipse cx="57" cy="140" rx="18" ry="6" fill="#e7c461" /><ellipse cx="103" cy="140" rx="18" ry="6" fill="#e7c461" /></>}
    {items.includes("dress_rapunzel") && <RapunzelDress />}
    {!coversPaws && !macaw && !set && <path d="M63 134V116M97 134V116" stroke="#967459" strokeWidth="3" strokeLinecap="round" />}
    {fox && <><path d="M38 65L34 14L65 42M95 42L126 14L122 65" fill={body} stroke="#9e5d40" strokeWidth="3" /><path d="M43 47L41 28L55 43M105 43L119 28L117 47" fill="#593f36" /></>}
    {cat ? <path d="M36 68 38 22 65 42M95 42 122 22 124 68" fill={body} stroke="#967459" strokeWidth="3" /> : rabbit ? <><ellipse cx="53" cy="32" rx="12" ry="30" fill={body} transform="rotate(-12 53 32)" /><ellipse cx="107" cy="32" rx="12" ry="30" fill={body} transform="rotate(12 107 32)" /><ellipse cx="53" cy="28" rx="5" ry="20" fill="#dbb4b7" transform="rotate(-12 53 32)" /><ellipse cx="107" cy="28" rx="5" ry="20" fill="#dbb4b7" transform="rotate(12 107 32)" /></> : alligator ? <><path d="m49 48 7-18 14 12 10-20 10 20 14-12 7 18" fill="#47745c" /><circle cx="57" cy="51" r="18" fill={face} /><circle cx="103" cy="51" r="18" fill={face} /></> : fox || macaw ? null : <><ellipse cx="37" cy="69" rx="17" ry="34" fill="#8d6147" transform="rotate(16 37 69)" /><ellipse cx="123" cy="69" rx="17" ry="34" fill="#8d6147" transform="rotate(-16 123 69)" /></>}
    <rect x="35" y="38" width="90" height="69" rx="33" fill={face} />
    {macaw && <MacawCheeks />}
    {fox && <><path d="M36 68Q54 70 80 88Q106 70 124 68Q127 104 80 109Q33 104 36 68Z" fill="#fff1d9" /><path d="M43 67L49 62M117 67L111 62" stroke="#cd8150" strokeWidth="3" strokeLinecap="round" /></>}
    {items.includes("suit_wolverine") && !hasHeadwear && <g data-headwear="suit_wolverine"><path d="M37 78L30 23L64 43H96L130 23L123 78L106 85L96 60H64L54 85Z" fill="#293e51" /><path d="M65 39Q80 34 95 39L105 84H55Z" fill="#f2ce4f" /><path d="M49 62L69 66L65 77L51 74ZM111 62L91 66L95 77L109 74Z" fill="#fff1de" /></g>}
    {set && <HolidayOutfit item={set} showHat={!hasHeadwear} />}
    {items.includes("sun_hat") && <g data-headwear="sun_hat"><path d="M48 40Q50 9 80 9Q110 9 112 40" fill="#e7ca89" /><path d="M33 40Q80 27 127 40Q121 51 80 48Q39 51 33 40" fill="#e7ca89" /><path d="M49 32Q80 26 111 32" stroke="#a67f66" strokeWidth="6" /></g>}
    {items.includes("party_hat") && <><path d="M55 42L81 3L105 42Z" fill="#bf969e" /><path d="M63 29L93 22M60 38L99 29" stroke="#f5d99b" strokeWidth="4" /><circle cx="81" cy="5" r="5" fill="#eacb83" /></>}
    {items.includes("beret_sage") && <><ellipse cx="80" cy="30" rx="39" ry="16" fill="#6f927d" transform="rotate(-8 80 30)" /><path d="M49 42H111" stroke="#47745c" strokeWidth="6" strokeLinecap="round" /><path d="M80 16V10" stroke="#47745c" strokeWidth="4" strokeLinecap="round" /></>}
    {items.includes("beanie_rose") && <><path d="M49 41Q49 10 80 10Q111 10 111 41Z" fill="#c88c94" /><path d="M61 31V21M73 30V17M87 30V17M99 31V21" stroke="#e6b9bd" strokeWidth="3" /><rect x="45" y="33" width="70" height="13" rx="6" fill="#b77b84" /><circle cx="80" cy="9" r="7" fill="#e6b9bd" /></>}
    {macaw ? <MacawBeak /> : alligator ? <><rect x="29" y="76" width="102" height="29" rx="14" fill="#bbd3a4" /><path d="M43 93Q80 107 117 93" fill="none" stroke="#47745c" strokeWidth="2" /><path d="m52 97 4 7 4-5m40 0 4 5 4-7" fill="#fff5df" /><circle cx="49" cy="84" r="2" fill="#47745c" /><circle cx="111" cy="84" r="2" fill="#47745c" /></> : <ellipse cx="80" cy="87" rx="22" ry="15" fill="#f7e9d5" />}
    <path d="M56 70q5-6 10 0m28 0q5-6 10 0" stroke="#433a31" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    {!alligator && !macaw && <><path d="m75 80 5 5 5-5Z" fill={rabbit ? "#c88c94" : "#584337"} /><path d="M80 85v5m-7 0q7 7 14 0" fill="none" stroke="#584337" strokeWidth="2" strokeLinecap="round" />{rabbit && <><path d="M76 94H84V101H76Z" fill="white" /><path d="M80 95V100" stroke="#d6c8bd" /><circle cx="48" cy="83" r="6" fill="#e6b9bd" /><circle cx="112" cy="83" r="6" fill="#e6b9bd" /></>}</>}
    {items.includes("mickey_ears") && (
      <g data-headwear="mickey_ears">
        <path d="M43 52C45 15 115 15 117 52" fill="none" stroke="#302e36" strokeWidth="7" strokeLinecap="round" />
        <circle cx="48" cy="25" r="18" fill="#302e36" />
        <circle cx="112" cy="25" r="18" fill="#302e36" />
        <path d="M37 22q2-7 9-8m55 8q2-7 9-8" fill="none" stroke="#55505c" strokeWidth="2.8" strokeLinecap="round" />
      </g>
    )}
    {items.includes("braid_rapunzel") && <RapunzelBraid />}
  </svg>;
}
