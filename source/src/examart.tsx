import React from "react";

export function ExamScene({ id, alt }: { id: string; alt: string }) {
  return (
    <div style={{ width: "100%", maxWidth: 360, margin: "0 auto 10px", borderRadius: 14, overflow: "hidden", border: "1.5px solid var(--bd)", background: "var(--sf2)" }}>
      <svg viewBox="0 0 320 170" width="100%" role="img" aria-label={alt} style={{ display: "block" }}>
        {renderScene(id)}
      </svg>
    </div>
  );
}

function renderScene(id: string) {
  switch (id) {
    case "coffee_laptop":
      return (
        <g>
          <rect width="320" height="170" fill="#fff4eb" />
          <rect x="20" y="14" width="125" height="96" rx="8" fill="#d9f0ff" stroke="#d8b498" strokeWidth="4" />
          <circle cx="52" cy="40" r="13" fill="#ffd66b" />
          <path d="M22 92 Q62 66 100 84 T143 82 L143 108 L22 108 Z" fill="#9bd8a6" />
          <rect x="0" y="122" width="320" height="48" fill="#c98e63" />
          <rect x="0" y="122" width="320" height="6" fill="#b0764d" />
          <circle cx="210" cy="60" r="20" fill="#ffdcc2" />
          <path d="M188 60 Q190 34 212 36 Q234 36 232 64 Q226 48 210 48 Q196 48 188 60 Z" fill="#3a2c2b" />
          <path d="M184 122 Q188 86 210 86 Q232 86 236 122 Z" fill="#e87a90" />
          <rect x="116" y="88" width="68" height="40" rx="4" fill="#4b5563" />
          <rect x="121" y="92" width="58" height="31" rx="2" fill="#e5f2ff" />
          <rect x="108" y="126" width="84" height="6" rx="3" fill="#6b7280" />
          <rect x="64" y="106" width="24" height="22" rx="4" fill="#ffffff" stroke="#d49b72" strokeWidth="2" />
          <path d="M88 111 Q96 111 96 117 Q96 123 88 123" fill="none" stroke="#d49b72" strokeWidth="2.5" />
          <path d="M72 99 Q75 93 72 88 M79 99 Q82 93 79 88" fill="none" stroke="#c89a7a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "rain_umbrella":
      return (
        <g>
          <rect width="320" height="170" fill="#dcebf7" />
          <path d="M35 34 Q50 18 72 24 Q92 14 112 28 Q124 32 120 44 L36 44 Z" fill="#9fb6cc" />
          <path d="M195 30 Q212 14 236 22 Q256 14 274 28 Q284 34 278 44 L196 44 Z" fill="#9fb6cc" />
          {[32, 68, 104, 144, 186, 224, 260, 290].map((x, i) => (
            <line key={x} x1={x} y1={52 + (i % 3) * 10} x2={x - 8} y2={74 + (i % 3) * 10} stroke="#5c93c9" strokeWidth="2.5" strokeLinecap="round" />
          ))}
          <rect x="0" y="136" width="320" height="34" fill="#7c8b99" />
          <ellipse cx="95" cy="152" rx="34" ry="6" fill="#9cc4e4" opacity="0.7" />
          <path d="M110 88 Q160 36 210 88 Z" fill="#f06292" />
          <line x1="160" y1="88" x2="160" y2="128" stroke="#4a5568" strokeWidth="3" />
          <path d="M160 128 Q160 135 153 135" fill="none" stroke="#4a5568" strokeWidth="3" strokeLinecap="round" />
          <circle cx="118" cy="86" r="14" fill="#ffdcc2" />
          <rect x="105" y="101" width="26" height="40" rx="8" fill="#4f86c6" />
          <circle cx="204" cy="88" r="14" fill="#ffdcc2" />
          <rect x="191" y="103" width="26" height="38" rx="8" fill="#f6a65b" />
        </g>
      );
    case "cooking_kitchen":
      return (
        <g>
          <rect width="320" height="170" fill="#fff8e8" />
          <rect x="0" y="116" width="320" height="54" fill="#e5d3b3" />
          <rect x="28" y="20" width="90" height="56" rx="6" fill="#f4e6cc" stroke="#d1b894" strokeWidth="2" />
          <circle cx="168" cy="56" r="18" fill="#ffdcc2" />
          <path d="M150 52 Q154 32 168 34 Q184 32 186 52 Z" fill="#3a2c2b" />
          <rect x="148" y="76" width="40" height="44" rx="10" fill="#70b58a" />
          <rect x="155" y="84" width="26" height="34" rx="4" fill="#ffffff" />
          <ellipse cx="100" cy="116" rx="34" ry="9" fill="#374151" />
          <rect x="130" y="112" width="26" height="5" rx="2" fill="#4b5563" />
          <circle cx="90" cy="108" r="6" fill="#63b365" />
          <circle cx="104" cy="106" r="6" fill="#ef6b5b" />
          <circle cx="114" cy="109" r="5" fill="#f5c451" />
          <path d="M92 94 Q96 86 92 80 M106 94 Q110 86 106 80" fill="none" stroke="#c4b5a0" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="248" cy="126" rx="36" ry="12" fill="#ffffff" stroke="#d1b894" strokeWidth="2" />
          <circle cx="238" cy="122" r="7" fill="#ef5350" />
          <circle cx="255" cy="121" r="8" fill="#66bb6a" />
          <circle cx="266" cy="125" r="6" fill="#ffa726" />
        </g>
      );
    case "park_jogging":
      return (
        <g>
          <rect width="320" height="170" fill="#dff5ff" />
          <circle cx="272" cy="36" r="18" fill="#ffd66b" />
          <path d="M0 108 Q80 86 165 104 T320 98 L320 170 L0 170 Z" fill="#8ad492" />
          <path d="M0 138 Q160 124 320 142 L320 170 L0 170 Z" fill="#e9c89b" />
          <rect x="44" y="66" width="10" height="44" fill="#8d6e63" />
          <circle cx="49" cy="56" r="22" fill="#58b368" />
          <rect x="240" y="72" width="9" height="36" fill="#8d6e63" />
          <circle cx="245" cy="64" r="19" fill="#66c276" />
          <circle cx="128" cy="76" r="13" fill="#ffdcc2" />
          <path d="M120 92 L136 92 L140 120 L118 120 Z" fill="#ff708d" />
          <path d="M122 120 L112 146 M134 120 L146 144" stroke="#374151" strokeWidth="5" strokeLinecap="round" />
          <circle cx="186" cy="74" r="13" fill="#ffdcc2" />
          <path d="M178 90 L194 90 L198 118 L176 118 Z" fill="#4f94d4" />
          <path d="M180 118 L170 145 M192 118 L204 143" stroke="#374151" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "packing_suitcase":
      return (
        <g>
          <rect width="320" height="170" fill="#f7f1ff" />
          <rect x="0" y="128" width="320" height="42" fill="#e5d9f2" />
          <rect x="52" y="54" width="132" height="84" rx="12" fill="#5c7cfa" stroke="#3b5bdb" strokeWidth="3" />
          <rect x="64" y="64" width="108" height="64" rx="6" fill="#edf2ff" />
          <rect x="72" y="72" width="46" height="22" rx="4" fill="#ff8fa3" />
          <rect x="72" y="98" width="46" height="22" rx="4" fill="#ffd166" />
          <rect x="124" y="72" width="40" height="48" rx="4" fill="#74c0fc" />
          <rect x="104" y="38" width="28" height="16" rx="4" fill="none" stroke="#3b5bdb" strokeWidth="4" />
          <rect x="210" y="78" width="42" height="54" rx="5" fill="#d6336c" />
          <circle cx="231" cy="100" r="10" fill="none" stroke="#ffd8a8" strokeWidth="2" />
          <rect x="262" y="98" width="36" height="28" rx="5" fill="#343a40" />
          <circle cx="280" cy="112" r="8" fill="#74c0fc" stroke="#ffffff" strokeWidth="2" />
        </g>
      );
    case "library_study":
      return (
        <g>
          <rect width="320" height="170" fill="#fdf6ec" />
          <rect x="18" y="16" width="84" height="110" rx="4" fill="#d4a373" />
          {[26, 56, 86].map((y) => (
            <g key={y}>
              <rect x="24" y={y} width="12" height="24" fill="#e76f51" />
              <rect x="38" y={y + 2} width="10" height="22" fill="#2a9d8f" />
              <rect x="50" y={y} width="14" height="24" fill="#e9c46a" />
              <rect x="66" y={y + 3} width="12" height="21" fill="#457b9d" />
              <rect x="80" y={y + 1} width="14" height="23" fill="#f4a261" />
            </g>
          ))}
          <rect x="108" y="122" width="196" height="48" fill="#c89b6e" />
          <circle cx="212" cy="64" r="18" fill="#ffdcc2" />
          <path d="M192 64 Q194 40 212 40 Q232 40 232 66 Q222 50 212 52 Q200 50 192 64 Z" fill="#2f2424" />
          <path d="M188 122 Q192 88 212 88 Q232 88 236 122 Z" fill="#8b7be8" />
          <polygon points="150,122 196,122 188,104 158,104" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="173" y1="104" x2="173" y2="122" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="246" y="106" width="32" height="16" rx="2" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" />
        </g>
      );
    case "gift_box":
      return (
        <g>
          <rect width="320" height="170" fill="#fff0f6" />
          <circle cx="58" cy="40" r="6" fill="#ffd43b" />
          <circle cx="264" cy="46" r="7" fill="#ff8787" />
          <circle cx="240" cy="30" r="5" fill="#74c0fc" />
          <circle cx="160" cy="54" r="20" fill="#ffdcc2" />
          <path d="M140 50 Q144 28 160 30 Q176 28 180 50 Z" fill="#3a2c2b" />
          <path d="M153 60 Q160 67 167 60" fill="none" stroke="#c92a2a" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M132 118 Q136 82 160 82 Q184 82 188 118 Z" fill="#ff7eb6" />
          <rect x="114" y="96" width="92" height="58" rx="8" fill="#ff6b6b" />
          <rect x="108" y="84" width="104" height="18" rx="5" fill="#fa5252" />
          <rect x="152" y="84" width="16" height="70" fill="#ffd43b" />
          <path d="M160 84 Q142 66 138 78 Q136 86 158 84 M160 84 Q178 66 182 78 Q184 86 162 84" fill="#ffd43b" />
        </g>
      );
    case "phone_order":
      return (
        <g>
          <rect width="320" height="170" fill="#fff6eb" />
          <rect x="0" y="114" width="320" height="56" fill="#d9a066" />
          <circle cx="96" cy="56" r="16" fill="#ffdcc2" />
          <path d="M74 114 Q78 78 96 78 Q114 78 118 114 Z" fill="#4dabf7" />
          <circle cx="224" cy="56" r="16" fill="#ffdcc2" />
          <path d="M202 114 Q206 78 224 78 Q242 78 246 114 Z" fill="#f783ac" />
          <rect x="142" y="88" width="36" height="40" rx="4" fill="#ffffff" stroke="#868e96" strokeWidth="2" />
          <rect x="148" y="94" width="10" height="10" fill="#212529" />
          <rect x="162" y="94" width="10" height="10" fill="#212529" />
          <rect x="148" y="108" width="10" height="10" fill="#212529" />
          <rect x="162" y="108" width="6" height="6" fill="#212529" />
          <rect x="114" y="76" width="24" height="40" rx="4" fill="#343a40" />
          <rect x="117" y="81" width="18" height="30" rx="2" fill="#a5d8ff" />
          <ellipse cx="64" cy="134" rx="24" ry="8" fill="#ffffff" />
          <ellipse cx="256" cy="134" rx="24" ry="8" fill="#ffffff" />
        </g>
      );
    case "train_window":
      return (
        <g>
          <rect width="320" height="170" fill="#e9ecef" />
          <rect x="28" y="18" width="180" height="108" rx="18" fill="#bfe6ff" stroke="#adb5bd" strokeWidth="5" />
          <circle cx="72" cy="48" r="14" fill="#ffe066" />
          <polygon points="32,122 86,58 134,122" fill="#74b884" />
          <polygon points="94,122 152,50 204,122" fill="#51a368" />
          <rect x="0" y="128" width="320" height="42" fill="#dee2e6" />
          <circle cx="254" cy="70" r="18" fill="#ffdcc2" />
          <path d="M236 66 Q240 46 256 46 Q274 46 274 70 Z" fill="#3a2c2b" />
          <path d="M236 70 Q236 52 254 52 Q272 52 272 70" fill="none" stroke="#ff6b6b" strokeWidth="4" />
          <circle cx="236" cy="72" r="5" fill="#ff6b6b" />
          <circle cx="272" cy="72" r="5" fill="#ff6b6b" />
          <path d="M226 140 Q232 94 254 94 Q276 94 282 140 Z" fill="#5c7cfa" />
        </g>
      );
    default: // team_meeting
      return (
        <g>
          <rect width="320" height="170" fill="#f1f8ff" />
          <rect x="44" y="16" width="144" height="82" rx="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
          <polyline points="62,76 90,54 118,62 154,34" fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="154" cy="34" r="4" fill="#10b981" />
          <rect x="24" y="126" width="272" height="44" rx="8" fill="#cbd5e1" />
          <circle cx="96" cy="96" r="14" fill="#ffdcc2" />
          <path d="M78 134 Q82 110 96 110 Q110 110 114 134 Z" fill="#f59e0b" />
          <circle cx="164" cy="92" r="14" fill="#ffdcc2" />
          <path d="M146 134 Q150 106 164 106 Q178 106 182 134 Z" fill="#10b981" />
          <circle cx="232" cy="96" r="14" fill="#ffdcc2" />
          <path d="M214 134 Q218 110 232 110 Q246 110 250 134 Z" fill="#ec4899" />
        </g>
      );
  }
}
