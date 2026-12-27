// New outfits, accessories, held props, refreshed & new rooms, refreshed & new furniture, and signature action FX.
import type { ReactNode } from "./kit";
import type { Kind } from "./petart";

// Reusable upgraded Ao Dai helper (silk sheen, mandarin collar piping, flowing panels, embroidered blossoms)
export function FancyAoDai({ main, hi, lo, trim, pants, pantsLo, stroke, flower, flowerCenter }: {
  main: string; hi: string; lo: string; trim: string; pants: string; pantsLo: string; stroke: string; flower: string; flowerCenter: string;
}) {
  return (
    <g>
      <path d="M74 166 L64 196 Q76 200 88 195 L90 172 Z" fill={pants} stroke={pantsLo} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M126 166 L136 196 Q124 200 112 195 L110 172 Z" fill={pants} stroke={pantsLo} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M76 156 L69 192 Q100 198 131 192 L124 156 Z" fill={lo} stroke={stroke} strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M76 132 C67 139, 66 151, 74 155 L82 149 Z" fill={main} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M124 132 C133 139, 134 151, 126 155 L118 149 Z" fill={main} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M84 131 L77 148 C80 154, 79 168, 74 196 Q100 203 126 196 C121 168, 120 154, 123 148 L116 131 Q100 137 84 131 Z" fill={main} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M87 151 C86 168, 84 182, 82 194" fill="none" stroke={hi} strokeWidth="3.5" strokeLinecap="round" opacity="0.46" />
      <path d="M113 156 C115 170, 117 183, 118 193" fill="none" stroke={lo} strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
      <path d="M78 194 Q100 200 122 194" fill="none" stroke={trim} strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
      <path d="M101 135 Q114 141 118.5 154" fill="none" stroke={trim} strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="109" cy="139" r="1.5" fill={trim} /><circle cx="114.5" cy="145" r="1.5" fill={trim} /><circle cx="117.5" cy="151" r="1.5" fill={trim} />
      <path d="M87 128 Q100 133 113 128 L114 135 Q100 140 86 135 Z" fill={main} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M88 129.5 Q100 134 112 129.5" fill="none" stroke={trim} strokeWidth="1.8" strokeLinecap="round" />
      <g transform="translate(95 166)">
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-3.5" rx="2.2" ry="3.5" transform={`rotate(${a})`} fill={flower} />)}
        <circle r="1.8" fill={flowerCenter} />
      </g>
      <g transform="translate(108 179) scale(0.78)">
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-3.5" rx="2.2" ry="3.5" transform={`rotate(${a})`} fill={flower} />)}
        <circle r="1.8" fill={flowerCenter} />
      </g>
      <path d="M98 170 q5 4 7 8" fill="none" stroke={trim} strokeWidth="1.3" strokeLinecap="round" opacity="0.88" />
    </g>
  );
}

export function ExtraOutfit({ id }: { id?: string }) {
  if (!id) return null;
  if (id === "aodai_pink") {
    return <FancyAoDai main="#ff9fc6" hi="#ffd9eb" lo="#e879a8" trim="#fff5fa" pants="#ffffff" pantsLo="#e6cfe0" stroke="#c84c82" flower="#ffffff" flowerCenter="#ffd86b" />;
  }
  if (id === "aodai_gold") {
    return <FancyAoDai main="#ffd55a" hi="#fff3b0" lo="#e8ac2c" trim="#fff9db" pants="#fff6df" pantsLo="#e6c88a" stroke="#b57816" flower="#ff5a7a" flowerCenter="#fff3b0" />;
  }
  if (id === "ny_aodai_2027") {
    return <FancyAoDai main="#e6354f" hi="#ff8a9b" lo="#b82038" trim="#ffe066" pants="#fff2cc" pantsLo="#e6c470" stroke="#8f1628" flower="#ffe066" flowerCenter="#ff5a7a" />;
  }
  if (id === "lolita_dress") {
    return (
      <g>
        <path d="M74 133 Q100 139 126 133 L137 188 Q100 201 63 188 Z" fill="#ff8eb8" stroke="#c93e7a" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M63 186 q6 6 12 0 q6 6 12 0 q6 6 13 0 q7 6 13 0 q6 6 12 0 q6 6 12 0" fill="#ffffff" stroke="#e48ab0" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M84 134 L79 186 Q100 192 121 186 L116 134 Q100 139 84 134 Z" fill="#fff7fb" stroke="#f0a8c8" strokeWidth="1.3" />
        <path d="M80 156 Q100 163 120 156" fill="none" stroke="#ff5c93" strokeWidth="3.2" strokeLinecap="round" />
        <g transform="translate(100 157)"><path d="M0 0 l-9 -5 v10 z M0 0 l9 -5 v10 z" fill="#ff4d79" stroke="#b82344" strokeWidth="1.1" strokeLinejoin="round" /><circle r="2.6" fill="#ffd4e5" stroke="#b82344" strokeWidth="1" /></g>
        <circle cx="91" cy="175" r="2.8" fill="#ff4d79" /><circle cx="109" cy="175" r="2.8" fill="#ff4d79" />
        <path d="M89.5 172.5 q1.5 -1.5 3 0 M107.5 172.5 q1.5 -1.5 3 0" stroke="#53b06b" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (id === "hanfu_jade") {
    return (
      <g>
        <path d="M74 134 C63 144, 62 162, 72 166 L80 152 Z" fill="#b4f0de" stroke="#2d8a74" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M126 134 C137 144, 138 162, 128 166 L120 152 Z" fill="#b4f0de" stroke="#2d8a74" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M77 132 Q100 139 123 132 L134 192 Q100 202 66 192 Z" fill="#88dec7" stroke="#2d8a74" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M82 132 L114 156 L86 156 L118 132" fill="#e6fff6" stroke="#2d8a74" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M76 156 Q100 162 124 156" fill="none" stroke="#ffd86b" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M100 159 L95 190 M100 159 L106 190" stroke="#ffd86b" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M72 184 Q100 192 128 184" fill="none" stroke="#e6fff6" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      </g>
    );
  }
  if (id === "trench_coat") {
    return (
      <g>
        <path d="M74 132 Q100 138 126 132 L134 189 Q100 196 66 189 Z" fill="#e8c39b" stroke="#96633b" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M85 132 L98 152 L100 144 L102 152 L115 132" fill="#f7dec0" stroke="#96633b" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M73 160 Q100 165 127 160" fill="none" stroke="#b87e4e" strokeWidth="4.2" strokeLinecap="round" />
        <rect x="96" y="157" width="8" height="6.5" rx="1.5" fill="#ffd86b" stroke="#96633b" strokeWidth="1.2" />
        <circle cx="92" cy="147" r="2" fill="#7a4c2a" /><circle cx="108" cy="147" r="2" fill="#7a4c2a" />
        <circle cx="92" cy="173" r="2" fill="#7a4c2a" /><circle cx="108" cy="173" r="2" fill="#7a4c2a" />
      </g>
    );
  }
  if (id === "sweater_heart") {
    return (
      <g>
        <path d="M74 133 Q100 140 126 133 L131 182 Q100 189 69 182 Z" fill="#ff9eb8" stroke="#c94375" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M70 177 Q100 184 130 177" fill="none" stroke="#ffe1eb" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M84 133 Q100 142 116 133" fill="none" stroke="#ffe1eb" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M100 170 l-11 -10 a6.5 6.5 0 0 1 11 -6.5 a6.5 6.5 0 0 1 11 6.5 z" fill="#ff4d79" stroke="#fff4f8" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
    );
  }
  if (id === "princess_gown") {
    return (
      <g>
        <path d="M75 133 Q100 139 125 133 L142 192 Q100 206 58 192 Z" fill="#c7b5ff" stroke="#6c52c4" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M70 186 Q100 198 130 186 L138 192 Q100 204 62 192 Z" fill="#ece4ff" opacity="0.85" />
        <path d="M80 154 Q100 164 120 154" fill="none" stroke="#ffe066" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M100 144 l2 4.5 l4.5 2 l-4.5 2 l-2 4.5 l-2 -4.5 l-4.5 -2 l4.5 -2 z" fill="#ffe066" stroke="#d48a1e" strokeWidth="0.8" />
        <circle cx="80" cy="178" r="2" fill="#fff7cc" /><circle cx="120" cy="176" r="2.2" fill="#fff7cc" /><circle cx="100" cy="186" r="1.8" fill="#fff" />
        <path d="M73 135 C65 139, 66 149, 76 149 Z M127 135 C135 139, 134 149, 124 149 Z" fill="#ece4ff" stroke="#6c52c4" strokeWidth="1.3" strokeLinejoin="round" />
      </g>
    );
  }
  if (id === "velvet_cape") {
    return (
      <g>
        <path d="M76 132 Q100 139 124 132 L139 184 Q100 197 61 184 Z" fill="#d43562" stroke="#851738" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M63 182 Q100 194 137 182" fill="none" stroke="#fff6f9" strokeWidth="4.8" strokeLinecap="round" />
        <path d="M78 134 Q100 142 122 134" fill="none" stroke="#fff6f9" strokeWidth="4.6" strokeLinecap="round" />
        <circle cx="100" cy="142" r="4.8" fill="#ffd86b" stroke="#b57816" strokeWidth="1.3" />
        <circle cx="100" cy="142" r="2.2" fill="#ff5a7a" />
      </g>
    );
  }
  if (id === "ny_tangzhuang") {
    return (
      <g>
        <path d="M74 132 Q100 138 126 132 L132 186 Q100 194 68 186 Z" fill="#e6354f" stroke="#96182c" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M87 128 Q100 133 113 128 L114 135 Q100 140 86 135 Z" fill="#ffd447" stroke="#b57816" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M100 136 v52" stroke="#ffd447" strokeWidth="2.2" />
        {[145, 157, 169].map((y) => <path key={y} d={`M92 ${y} h16`} stroke="#ffd447" strokeWidth="2.4" strokeLinecap="round" />)}
        <circle cx="82" cy="164" r="6" fill="none" stroke="#ffd447" strokeWidth="1.3" opacity="0.85" />
        <circle cx="118" cy="164" r="6" fill="none" stroke="#ffd447" strokeWidth="1.3" opacity="0.85" />
        <path d="M70 183 Q100 190 130 183" fill="none" stroke="#ffd447" strokeWidth="3.2" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "d_sailor_pink") {
    return (
      <g>
        <path d="M75 133 Q100 139 125 133 L134 189 Q100 197 66 189 Z" fill="#ffffff" stroke="#d46896" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M71 164 L129 164 L134 189 Q100 197 66 189 Z" fill="#ff9ec4" stroke="#d46896" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M76 133 L100 153 L124 133" fill="#ff8ab5" stroke="#c94378" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M80 134 L100 150 L120 134" fill="none" stroke="#ffffff" strokeWidth="1.6" />
        <path d="M100 151 l-6 10 h12 z" fill="#ff4d79" stroke="#b82344" strokeWidth="1.1" strokeLinejoin="round" />
      </g>
    );
  }
  if (id === "d_kimono_spring") {
    return (
      <g>
        <path d="M73 134 C61 142, 60 162, 72 167 L80 152 Z" fill="#ff94b2" stroke="#c4345c" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M127 134 C139 142, 140 162, 128 167 L120 152 Z" fill="#ff94b2" stroke="#c4345c" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M77 132 Q100 138 123 132 L130 192 Q100 199 70 192 Z" fill="#ff8aa8" stroke="#c4345c" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M83 132 L103 156 L117 132" fill="#fff5f8" stroke="#c4345c" strokeWidth="1.3" strokeLinejoin="round" />
        <rect x="75" y="155" width="50" height="11" rx="3" fill="#ffe082" stroke="#c98a1e" strokeWidth="1.3" />
        <path d="M75 160.5 h50" stroke="#ff5a7a" strokeWidth="2" />
        <circle cx="88" cy="180" r="3.4" fill="#ffe3ee" /><circle cx="114" cy="178" r="2.8" fill="#ffe082" />
      </g>
    );
  }
  if (id === "d_magic_cloak") {
    return (
      <g>
        <path d="M75 132 Q100 139 125 132 L139 190 Q100 202 61 190 Z" fill="#6850b8" stroke="#3b2678" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M78 133 Q100 144 122 133" fill="none" stroke="#ffd86b" strokeWidth="3" strokeLinecap="round" />
        <path d="M64 188 Q100 199 136 188" fill="none" stroke="#ffd86b" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M100 148 l2 4.8 l4.8 2 l-4.8 2 l-2 4.8 l-2 -4.8 l-4.8 -2 l4.8 -2 z" fill="#ffe066" />
        <circle cx="82" cy="172" r="2" fill="#ffe066" /><circle cx="118" cy="174" r="1.8" fill="#9be4ff" />
      </g>
    );
  }
  return null;
}

export function ExtraAcc({ id, k }: { id?: string; k: Kind }) {
  if (!id) return null;
  const top = k === "dragon" ? 50 : k === "panda" ? 51 : 52;
  const sideX = k === "bunny" ? 131 : k === "dragon" ? 133 : 126;
  const sideY = k === "bunny" ? 64 : k === "dragon" ? 64 : 58;

  if (id === "ribbon_silk") {
    return (
      <g transform={`translate(${sideX} ${sideY}) rotate(20)`}>
        <path d="M0 0 L-14 -7 C-16 -2 -16 3 -14 7 Z M0 0 L14 -7 C16 -2 16 3 14 7 Z" fill="#ff6b9d" stroke="#b82356" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-2 3 C-7 13 -12 20 -15 26 M2 3 C7 13 10 21 12 27" fill="none" stroke="#ff8ab5" strokeWidth="3.2" strokeLinecap="round" />
        <circle r="4.2" fill="#ffc4dc" stroke="#b82356" strokeWidth="1.3" />
      </g>
    );
  }
  if (id === "cherry_clip") {
    return (
      <g transform={`translate(${sideX - 2} ${sideY}) rotate(14)`}>
        <path d="M0 -10 C-3 -4 -6 0 -7 5 M0 -10 C4 -4 6 0 7 5" fill="none" stroke="#45a864" strokeWidth="2" strokeLinecap="round" />
        <path d="M0 -10 q6 -3 9 2 q-5 4 -9 -2z" fill="#6ccf8a" stroke="#3b8f55" strokeWidth="0.9" />
        <circle cx="-7" cy="8" r="5.5" fill="#e83556" stroke="#9e1834" strokeWidth="1.3" />
        <circle cx="7" cy="8" r="5.5" fill="#ff4d6d" stroke="#9e1834" strokeWidth="1.3" />
        <circle cx="-8.5" cy="6.2" r="1.6" fill="#ffd4e0" /><circle cx="5.5" cy="6.2" r="1.6" fill="#ffd4e0" />
      </g>
    );
  }
  if (id === "moon_tiara") {
    return (
      <g transform={`translate(100 ${top - 2})`}>
        <path d="M-24 6 Q0 -8 24 6" fill="none" stroke="#d8c4ff" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-18 4 L-12 -8 L-5 0 L0 -14 L5 0 L12 -8 L18 4" fill="#ebe0ff" stroke="#7c58c4" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="0" cy="-5" r="4.5" fill="#ffe066" stroke="#c98a1e" strokeWidth="1.1" />
        <circle cx="2" cy="-6" r="3.4" fill="#ebe0ff" />
        <circle cx="-12" cy="-8" r="2" fill="#9be4ff" /><circle cx="12" cy="-8" r="2" fill="#9be4ff" />
      </g>
    );
  }
  if (id === "cat_headphones") {
    return (
      <g>
        <path d="M51 89 A49 44 0 0 1 149 89" fill="none" stroke="#ff7eb6" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M55 86 A45 40 0 0 1 145 86" fill="none" stroke="#ffd4e5" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M62 56 L66 41 L78 51 Z M138 56 L134 41 L122 51 Z" fill="#ff9cc6" stroke="#c93675" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="44" y="81" width="11" height="24" rx="5.5" fill="#ff6b9d" stroke="#c93675" strokeWidth="1.6" />
        <rect x="145" y="81" width="11" height="24" rx="5.5" fill="#ff6b9d" stroke="#c93675" strokeWidth="1.6" />
        <rect x="47" y="86" width="3" height="12" rx="1.5" fill="#ffd4e5" />
        <rect x="150" y="86" width="3" height="12" rx="1.5" fill="#ffd4e5" />
      </g>
    );
  }
  if (id === "angel_wings") {
    return (
      <g transform={`translate(100 ${top - 16})`}>
        <ellipse cx="0" cy="0" rx="22" ry="6.2" fill="none" stroke="#ffd447" strokeWidth="4.2" />
        <ellipse cx="0" cy="0" rx="22" ry="6.2" fill="none" stroke="#fff9d6" strokeWidth="1.5" />
        <path d="M-26 -4 l1.4 3 l3 1.4 l-3 1.4 l-1.4 3 l-1.4 -3 l-3 -1.4 l3 -1.4 z" fill="#ffe066" />
        <path d="M27 -2 l1.1 2.4 l2.4 1.1 l-2.4 1.1 l-1.1 2.4 l-1.1 -2.4 l-2.4 -1.1 l2.4 -1.1 z" fill="#fff7cc" />
      </g>
    );
  }
  if (id === "pearl_beret") {
    return (
      <g transform={`translate(100 ${top + 2})`}>
        <ellipse cx="0" cy="1" rx="33" ry="12" fill="#d93d69" stroke="#8f183b" strokeWidth="1.8" />
        <ellipse cx="-6" cy="-2" rx="18" ry="5" fill="#ff8ab5" opacity="0.45" />
        <path d="M0 -11 q4 -6 1 -8" fill="none" stroke="#8f183b" strokeWidth="2.4" strokeLinecap="round" />
        {[-18, -9, 0, 9, 18].map((x) => <circle key={x} cx={x} cy={6 - Math.abs(x) * 0.14} r="2.4" fill="#fff9fc" stroke="#d49eb8" strokeWidth="0.9" />)}
      </g>
    );
  }
  if (id === "crystal_crown") {
    return (
      <g transform={`translate(100 ${top - 2})`}>
        <path d="M-22 6 L-18 -11 L-8 -2 L0 -17 L8 -2 L18 -11 L22 6 Z" fill="#a8e8ff" stroke="#3c8cc9" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M-20 5 h40" stroke="#3c8cc9" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="0,-10 4,-2 0,4 -4,-2" fill="#ff7eb6" stroke="#fff" strokeWidth="0.9" />
        <circle cx="-18" cy="-12" r="2.5" fill="#fff7cc" /><circle cx="0" cy="-18.5" r="3" fill="#fff7cc" /><circle cx="18" cy="-12" r="2.5" fill="#fff7cc" />
      </g>
    );
  }
  if (id === "lotus_pin") {
    return (
      <g transform={`translate(${sideX - 2} ${sideY - 2}) rotate(22)`}>
        <path d="M-14 6 L16 -8" stroke="#c9963b" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M10 -4 v14" stroke="#88e0c4" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="10" cy="11" r="2.4" fill="#ff9cc6" />
        <path d="M-6 2 q6 -14 12 0 q-6 4 -12 0z" fill="#ff9cc6" stroke="#c94378" strokeWidth="1.1" />
        <path d="M-10 3 q4 -9 8 0 M2 3 q4 -9 8 0" fill="#ffd4e5" stroke="#c94378" strokeWidth="1" />
        <circle cx="0" cy="1" r="2" fill="#ffe066" />
      </g>
    );
  }
  if (id === "ny_hairpin") {
    return (
      <g transform={`translate(${sideX - 2} ${sideY}) rotate(18)`}>
        <path d="M-12 2 L14 -4" stroke="#ffd447" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="0" cy="-1" r="6" fill="#e6354f" stroke="#96182c" strokeWidth="1.3" />
        <circle cx="0" cy="-1" r="2.4" fill="#ffd447" />
        <path d="M8 -2 v14 M5 10 l3 5 l3 -5" fill="none" stroke="#ff5268" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  if (id === "ny_crown_gold") {
    return (
      <g transform={`translate(100 ${top - 2})`}>
        <path d="M-24 6 Q0 -7 24 6" fill="none" stroke="#d48a1e" strokeWidth="3.2" strokeLinecap="round" />
        {[-16, 0, 16].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 1 ? -6 : 0}) scale(${i === 1 ? 1.15 : 0.85})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-4.5" rx="2.8" ry="4.5" transform={`rotate(${a})`} fill="#ffd447" stroke="#c97a16" strokeWidth="0.8" />)}
            <circle r="2.2" fill="#e6354f" />
          </g>
        ))}
      </g>
    );
  }
  if (id === "d_bunny_hood") {
    return (
      <g>
        <path d="M51 92 A49 44 0 0 1 149 92" fill="none" stroke="#fff0f5" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="49" cy="95" r="11" fill="#ff6b9d" stroke="#c93675" strokeWidth="1.6" />
        <circle cx="151" cy="95" r="11" fill="#ff6b9d" stroke="#c93675" strokeWidth="1.6" />
        <circle cx="46" cy="92" r="2.5" fill="#ffd4e5" /><circle cx="148" cy="92" r="2.5" fill="#ffd4e5" />
      </g>
    );
  }
  if (id === "d_star_glasses") {
    return (
      <g fill="rgba(255,235,160,0.32)" stroke="#d48a1e" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="82" cy="95" r="13.5" /><circle cx="118" cy="95" r="13.5" /><path d="M95.5 95 h9" />
        <path d="M68 84 l1.5 3.2 l3.2 1.5 l-3.2 1.5 l-1.5 3.2 l-1.5 -3.2 l-3.2 -1.5 l3.2 -1.5 z" fill="#ffe066" stroke="none" />
        <path d="M132 84 l1.5 3.2 l3.2 1.5 l-3.2 1.5 l-1.5 3.2 l-1.5 -3.2 l-3.2 -1.5 l3.2 -1.5 z" fill="#ffe066" stroke="none" />
      </g>
    );
  }
  if (id === "d_butterfly_pin") {
    return (
      <g transform={`translate(${sideX - 2} ${sideY - 2}) rotate(18)`}>
        <ellipse cx="-8" cy="-4" rx="8.5" ry="5.5" transform="rotate(-22 -8 -4)" fill="#c9a6ff" stroke="#7c52c4" strokeWidth="1.3" />
        <ellipse cx="8" cy="-4" rx="8.5" ry="5.5" transform="rotate(22 8 -4)" fill="#ff9cc6" stroke="#c93e7a" strokeWidth="1.3" />
        <ellipse cx="-6" cy="5" rx="6" ry="4" transform="rotate(18 -6 5)" fill="#9be4ff" stroke="#4599d6" strokeWidth="1.2" />
        <ellipse cx="6" cy="5" rx="6" ry="4" transform="rotate(-18 6 5)" fill="#ffe082" stroke="#c98a1e" strokeWidth="1.2" />
        <ellipse cx="0" cy="0" rx="2.2" ry="7" fill="#4a2a52" />
      </g>
    );
  }
  return null;
}

export function ExtraHold({ id }: { id?: string }) {
  if (!id) return null;
  const g = (c: ReactNode) => <g transform="translate(56 155)">{c}</g>;
  if (id === "ny_fan_gold") {
    return g(
      <g transform="rotate(-18)">
        <path d="M0 10 L-18 -8 A24 24 0 0 1 18 -8 Z" fill="#e6354f" stroke="#96182c" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-13 -4 A17 17 0 0 1 13 -4" fill="none" stroke="#ffe066" strokeWidth="2.8" />
        <path d="M0 10 L-10 -9 M0 10 L0 -12 M0 10 L10 -9" stroke="#ffe066" strokeWidth="1.2" opacity="0.9" />
        <circle cx="0" cy="10" r="2.6" fill="#ffd447" stroke="#96182c" strokeWidth="1" />
      </g>
    );
  }
  if (id === "d_wand_star") {
    return g(
      <g transform="rotate(-20)">
        <path d="M0 24 L0 -6" stroke="#ff8ab5" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M0 -20 L3.4 -11.5 L12.5 -10.5 L5.5 -4.6 L7.5 4.2 L0 -0.8 L-7.5 4.2 L-5.5 -4.6 L-12.5 -10.5 L-3.4 -11.5 Z" fill="#ffe066" stroke="#d48a1e" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="0" cy="-7" r="3" fill="#ff7eb6" />
      </g>
    );
  }
  if (id === "d_boba_plush") {
    return g(
      <g transform="rotate(-8)">
        <path d="M2 -10 L6 -22" stroke="#ff5c93" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M-10 -9 h20 l-2.5 24 h-15 z" fill="#f3d2b0" stroke="#9e6b43" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="-11.5" y="-11" width="23" height="3.6" rx="1.5" fill="#ff9cc6" stroke="#c94378" strokeWidth="1.1" />
        <circle cx="-4" cy="9.5" r="2.1" fill="#4a2e22" /><circle cx="1" cy="11" r="2.1" fill="#4a2e22" /><circle cx="5" cy="9" r="2.1" fill="#4a2e22" />
      </g>
    );
  }
  if (id === "d_bouquet_rose") {
    return g(
      <g transform="rotate(-12)">
        <path d="M-12 2 L0 26 L12 2 Z" fill="#ffe1ee" stroke="#d46896" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-5 15 l5 4 l5 -4" fill="#ff7eb6" />
        {[[-6.5, -4, "#ff6b9d"], [6.5, -4, "#ff8ab5"], [0, -10, "#ff4d79"]].map(([x, y, c], i) => (
          <g key={i}><circle cx={Number(x)} cy={Number(y)} r="5.5" fill={String(c)} stroke="#b82356" strokeWidth="1.1" /><circle cx={Number(x) - 1.2} cy={Number(y) - 1.2} r="1.6" fill="#ffd4e5" /></g>
        ))}
      </g>
    );
  }
  return null;
}

// Refreshed room backgrounds (upgrades existing rooms + adds all 7 new rooms)
export function RefreshedRoomBg({ id, rg }: { id?: string; rg: string }): ReactNode {
  if (!id) {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}defw`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff4f9" /><stop offset="72%" stopColor="#fce8f4" /><stop offset="100%" stopColor="#f6dcf0" /></linearGradient>
          <linearGradient id={`${rg}deff`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fae0eb" /><stop offset="100%" stopColor="#f2cce0" /></linearGradient>
        </defs>
        <rect width="200" height="168" fill={`url(#${rg}defw)`} />
        <rect y="168" width="200" height="52" fill={`url(#${rg}deff)`} />
        <path d="M0 168 h200" stroke="#ffffff" strokeWidth="2.5" opacity="0.7" />
        <circle cx="100" cy="76" r="56" fill="#ffffff" opacity="0.28" />
      </g>
    );
  }
  if (id === "sakura") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}skw`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffeaf3" /><stop offset="70%" stopColor="#ffdbe9" /><stop offset="100%" stopColor="#ffe8e3" /></linearGradient>
          <linearGradient id={`${rg}skf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fae2dc" /><stop offset="100%" stopColor="#f3cbbd" /></linearGradient>
        </defs>
        <rect width="200" height="166" fill={`url(#${rg}skw)`} />
        <rect y="166" width="200" height="54" fill={`url(#${rg}skf)`} />
        <path d="M0 166 h200" stroke="#fff7f9" strokeWidth="3" />
        {/* Soft sunlit arched window */}
        <path d="M62 128 V68 A38 38 0 0 1 138 68 V128 Z" fill="#fff8fc" opacity="0.65" stroke="#ffffff" strokeWidth="3" />
        <path d="M100 30 v98 M62 86 h76" stroke="#ffffff" strokeWidth="2.2" opacity="0.85" />
        {/* Sakura branch */}
        <path d="M0 44 Q42 30 74 52 M200 58 Q162 46 138 66" fill="none" stroke="#b57a88" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
        {[[26, 36, 1], [54, 46, 0.85], [168, 52, 1.05], [146, 62, 0.8], [34, 118, 0.72], [174, 132, 0.76]].map(([x, y, sc], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5.2" rx="3.4" ry="5.8" transform={`rotate(${a})`} fill={i % 2 ? "#ff9fc6" : "#ffb8d6"} />)}
            <circle r="2.2" fill="#fff4c4" />
          </g>
        ))}
        <ellipse cx="100" cy="202" rx="76" ry="12" fill="#f0b6c6" opacity="0.28" />
      </g>
    );
  }
  if (id === "rosegarden") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}rgw`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff0f5" /><stop offset="68%" stopColor="#ffe0eb" /><stop offset="100%" stopColor="#e8f5e9" /></linearGradient>
        </defs>
        <rect width="200" height="220" fill={`url(#${rg}rgw)`} />
        <path d="M26 168 V74 A74 62 0 0 1 174 74 V168" fill="rgba(255,255,255,0.45)" stroke="#ffffff" strokeWidth="3.5" />
        <path d="M100 12 v156 M26 96 h148" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
        <rect y="168" width="200" height="52" fill="#f6e6dc" />
        <path d="M0 168 h200" stroke="#ffffff" strokeWidth="2.5" />
        <path d="M22 150 Q18 90 52 38 M178 150 Q182 90 148 38" fill="none" stroke="#68b884" strokeWidth="3" strokeLinecap="round" />
        {[[26, 118, "#ff6b9d"], [34, 72, "#ff8ab5"], [52, 42, "#ff4d79"], [174, 112, "#ff8ab5"], [164, 68, "#ff6b9d"], [148, 42, "#ff4d79"]].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><circle r="7" fill={String(c)} /><circle cx="-1.5" cy="-1.5" r="2.2" fill="#ffd4e5" /></g>
        ))}
      </g>
    );
  }
  if (id === "teahouse") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}thw`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fdf6e9" /><stop offset="100%" stopColor="#f2e2c8" /></linearGradient>
        </defs>
        <rect width="200" height="168" fill={`url(#${rg}thw)`} />
        <rect y="168" width="200" height="52" fill="#d9be94" />
        <path d="M0 168 h200" stroke="#a67c52" strokeWidth="3" />
        {/* Moon window looking out at misty hills */}
        <circle cx="100" cy="84" r="52" fill="#e4f5ee" stroke="#b58354" strokeWidth="4.5" />
        <path d="M52 106 Q80 76 112 96 T150 98 A52 52 0 0 1 52 106 Z" fill="#9cd4b8" opacity="0.7" />
        <path d="M62 120 Q100 94 140 116 A52 52 0 0 1 62 120 Z" fill="#73b896" opacity="0.65" />
        <circle cx="122" cy="58" r="10" fill="#fff3c4" />
        <path d="M18 0 v168 M182 0 v168" stroke="#c89b6e" strokeWidth="6" />
      </g>
    );
  }
  if (id === "bakery") {
    return (
      <g>
        <rect width="200" height="166" fill="#fff5ee" />
        <rect y="166" width="200" height="54" fill="#fde2d8" />
        {[0, 25, 50, 75, 100, 125, 150, 175].map((x, i) => (
          <path key={x} d={`M${x} 0 h25 v24 a12.5 10 0 0 1 -25 0 z`} fill={i % 2 ? "#ff8ab5" : "#fff9fb"} />
        ))}
        <rect x="20" y="54" width="54" height="44" rx="8" fill="#fff" stroke="#e8a6be" strokeWidth="2.5" />
        <path d="M30 84 h34 M34 84 l4 -12 h10 l4 12" fill="#ff9cc6" stroke="#c94378" strokeWidth="1.2" />
        <circle cx="47" cy="70" r="3.5" fill="#ff4d79" />
        <rect x="130" y="54" width="50" height="44" rx="8" fill="#e6f5ff" stroke="#e8a6be" strokeWidth="2.5" />
        <path d="M155 54 v44 M130 76 h50" stroke="#ffffff" strokeWidth="2.2" />
      </g>
    );
  }
  if (id === "aurora") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}aus`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#12183d" /><stop offset="65%" stopColor="#26346e" /><stop offset="100%" stopColor="#3a4c8a" /></linearGradient>
          <linearGradient id={`${rg}aur1`} x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#58f2c2" stopOpacity="0" /><stop offset="45%" stopColor="#58f2c2" stopOpacity="0.65" /><stop offset="100%" stopColor="#b388ff" stopOpacity="0" /></linearGradient>
        </defs>
        <rect width="200" height="174" fill={`url(#${rg}aus)`} />
        <path d="M-10 78 Q55 24 115 62 T210 38 L210 88 Q145 108 95 82 T-10 112 Z" fill={`url(#${rg}aur1)`} />
        <path d="M-10 104 Q70 58 140 84 T215 64" fill="none" stroke="#a694ff" strokeWidth="14" opacity="0.28" />
        {[[22, 22], [58, 16], [96, 32], [148, 20], [182, 46], [34, 62], [164, 88]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 1.2} fill="#fff9d6" />)}
        <path d="M0 174 Q55 156 105 168 T200 162 V220 H0 Z" fill="#eef6ff" />
        <path d="M18 168 L28 136 L38 168 Z M164 166 L176 130 L188 166 Z" fill="#2b456e" />
      </g>
    );
  }
  if (id === "palace") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}pal`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e8e0ff" /><stop offset="65%" stopColor="#f9e6ff" /><stop offset="100%" stopColor="#fff3f9" /></linearGradient>
        </defs>
        <rect width="200" height="170" fill={`url(#${rg}pal)`} />
        <rect y="170" width="200" height="50" fill="#f2e6fa" />
        <path d="M0 170 h200" stroke="#ffd86b" strokeWidth="2.5" />
        <rect x="12" y="24" width="16" height="146" rx="4" fill="#ffffff" stroke="#d4c2f0" strokeWidth="1.5" />
        <rect x="172" y="24" width="16" height="146" rx="4" fill="#ffffff" stroke="#d4c2f0" strokeWidth="1.5" />
        <path d="M28 54 A72 44 0 0 1 172 54" fill="none" stroke="#ffd86b" strokeWidth="3" />
        {[[60, 44], [100, 26], [140, 44], [44, 92], [156, 92]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 5} l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5 z`} fill="#ffd86b" />
        ))}
      </g>
    );
  }
  if (id === "ny_fireworks_room") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}nyf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1c1642" /><stop offset="70%" stopColor="#3c225c" /><stop offset="100%" stopColor="#6e2954" /></linearGradient>
        </defs>
        <rect width="200" height="176" fill={`url(#${rg}nyf)`} />
        <rect y="176" width="200" height="44" fill="#3a2042" />
        <path d="M0 176 h200" stroke="#ffd447" strokeWidth="2.5" />
        {[[46, 54, "#ffd447", 18], [154, 48, "#ff6b9d", 20], [102, 34, "#88f0e0", 14]].map(([x, y, c, r], idx) => (
          <g key={idx} transform={`translate(${x} ${y})`}>
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
              <path key={a} d={`M0 -4 L0 -${r}`} stroke={String(c)} strokeWidth="2" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill="#fff7cc" />
          </g>
        ))}
        <text x="100" y="96" textAnchor="middle" fontSize="15" fontWeight="900" fill="#ffe066" opacity="0.55" letterSpacing="3">2027</text>
      </g>
    );
  }
  if (id === "d_sunset_room") {
    return (
      <g>
        <defs>
          <linearGradient id={`${rg}sun`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7a5496" /><stop offset="45%" stopColor="#ff7e88" /><stop offset="80%" stopColor="#ffc482" /><stop offset="100%" stopColor="#ffe5a8" /></linearGradient>
        </defs>
        <rect width="200" height="156" fill={`url(#${rg}sun)`} />
        <circle cx="100" cy="128" r="28" fill="#fff3b8" opacity="0.9" />
        <rect y="150" width="200" height="36" fill="#ff9e8a" opacity="0.8" />
        <path d="M0 156 q25 -6 50 0 t50 0 t50 0 t50 0" fill="none" stroke="#fff3c4" strokeWidth="2.5" opacity="0.7" />
        <rect y="178" width="200" height="42" fill="#f6cfa6" />
      </g>
    );
  }
  return null;
}

// Refreshed existing furniture + all 11 new furniture items (keeping teddy bear plushie intact in Room)
export function RefreshedFurn({ furn, rg }: { furn?: string[]; rg: string }) {
  if (!furn || !furn.length) return null;
  const has = (k: string) => furn.includes(k);
  return (
    <g>
      {has("d_cherry_arch") ? (
        <g>
          <path d="M18 198 V78 A82 64 0 0 1 182 78 V198" fill="none" stroke="#f7b6cf" strokeWidth="7" strokeLinecap="round" opacity="0.75" />
          <path d="M22 198 V78 A78 60 0 0 1 178 78 V198" fill="none" stroke="#fff5f9" strokeWidth="2" strokeDasharray="4 4" />
          {[[26, 86], [56, 36], [100, 18], [144, 36], [174, 86]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}><circle r="6.5" fill={i % 2 ? "#ff7eb6" : "#ff9cc6"} /><circle r="2.2" fill="#ffe066" /></g>
          ))}
        </g>
      ) : null}
      {has("window_frame") ? (
        <g transform="translate(144 30)">
          <path d="M0 64 V22 A22 22 0 0 1 44 22 V64 Z" fill="#dff4ff" stroke="#e4a882" strokeWidth="3.5" />
          <path d="M22 0 v64 M0 34 h44" stroke="#ffffff" strokeWidth="2.4" />
          <path d="M2 16 Q12 36 4 62 M42 16 Q32 36 40 62" fill="none" stroke="#ffb3d1" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
        </g>
      ) : null}
      {has("fairylights") ? (
        <g>
          <path d="M0 14 Q50 32 100 18 T200 14" fill="none" stroke="#c89262" strokeWidth="1.8" />
          {[[18, 20, "#ffe066"], [44, 24, "#ff9cc6"], [72, 23, "#9be4ff"], [100, 18, "#ffe066"], [128, 22, "#ffb3d1"], [156, 23, "#a6f0d4"], [182, 18, "#ffe066"]].map(([x, y, c], i) => (
            <g key={i}><circle cx={Number(x)} cy={Number(y)} r="6" fill={String(c)} opacity="0.28" /><circle cx={Number(x)} cy={Number(y)} r="3.1" fill={String(c)} stroke="#fff" strokeWidth="0.8" /></g>
          ))}
        </g>
      ) : null}
      {has("chandelier") ? (
        <g transform="translate(100 0)">
          <path d="M0 0 v16" stroke="#d4a038" strokeWidth="2.6" />
          <path d="M-22 22 Q0 12 22 22" fill="none" stroke="#d4a038" strokeWidth="2.4" strokeLinecap="round" />
          {[-20, 0, 20].map((x) => (
            <g key={x}><circle cx={x} cy="24" r="5" fill="#fff3b0" opacity="0.45" /><path d={`M${x} 20 l2.5 5 l-2.5 5 l-2.5 -5 z`} fill="#c8f0ff" stroke="#7cb8e4" strokeWidth="0.8" /></g>
          ))}
        </g>
      ) : null}
      {has("ny_lantern_pair") ? (
        <g>
          {[22, 178].map((x) => (
            <g key={x} transform={`translate(${x} 24)`}>
              <path d="M0 -24 v12" stroke="#ffd447" strokeWidth="2" />
              <ellipse cx="0" cy="0" rx="12" ry="13" fill="#e6354f" stroke="#96182c" strokeWidth="1.5" />
              <path d="M-6 -12 q-4 12 0 24 M6 -12 q4 12 0 24" fill="none" stroke="#ff9aa8" strokeWidth="1.2" />
              <rect x="-5.5" y="-14" width="11" height="3.5" rx="1.2" fill="#ffd447" />
              <rect x="-5.5" y="11" width="11" height="3.5" rx="1.2" fill="#ffd447" />
              <path d="M0 14.5 v11 M-3 16 v8 M3 16 v8" stroke="#ffd447" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : null}
      {has("bookshelf") ? (
        <g transform="translate(6 82)">
          <rect width="38" height="62" rx="6" fill="#f7dec2" stroke="#b57e50" strokeWidth="2" />
          <path d="M2 22 h34 M2 42 h34" stroke="#b57e50" strokeWidth="2.5" />
          <rect x="6" y="8" width="6" height="13" rx="1.5" fill="#ff8ab5" /><rect x="13" y="6" width="6" height="15" rx="1.5" fill="#8fb8ff" /><rect x="20" y="9" width="6" height="12" rx="1.5" fill="#ffd466" />
          <rect x="7" y="27" width="6" height="14" rx="1.5" fill="#7ad8a8" /><rect x="14" y="29" width="7" height="12" rx="1.5" fill="#c59bff" /><rect x="23" y="26" width="6" height="15" rx="1.5" fill="#ff9c86" />
        </g>
      ) : null}
      {has("musicbox") ? (
        <g transform="translate(158 106)">
          <rect x="0" y="22" width="34" height="5" rx="2.5" fill="#e0a87a" stroke="#a66f46" strokeWidth="1.3" />
          <path d="M6 22 A11 11 0 0 1 28 22 Z" fill="rgba(210,242,255,0.68)" stroke="#7cb8e4" strokeWidth="1.4" />
          <path d="M17 14 l1.4 3 l3 1.4 l-3 1.4 l-1.4 3 l-1.4 -3 l-3 -1.4 l3 -1.4 z" fill="#ffd454" />
          <text x="26" y="9" fontSize="10" fill="#ff6b9d">♪</text>
        </g>
      ) : null}
      {has("rug") ? (
        <g>
          <ellipse cx="100" cy="203" rx="74" ry="13.5" fill="#ffbfd8" stroke="#f08eb6" strokeWidth="1.6" opacity="0.82" />
          <ellipse cx="100" cy="203" rx="64" ry="9.5" fill="none" stroke="#fff5f9" strokeWidth="1.6" strokeDasharray="4 3" />
        </g>
      ) : null}
      {has("cushion_cloud") ? (
        <g transform="translate(154 190)">
          <ellipse cx="0" cy="6" rx="28" ry="12" fill="#ffffff" stroke="#d4c2e6" strokeWidth="1.8" />
          <circle cx="-14" cy="-1" r="10" fill="#fff9fc" /><circle cx="0" cy="-5" r="12" fill="#ffffff" /><circle cx="14" cy="-1" r="10" fill="#fff9fc" />
        </g>
      ) : null}
      {has("d_cat_bed") ? (
        <g transform="translate(154 194)">
          <ellipse cx="0" cy="5" rx="26" ry="11" fill="#ffe6f0" stroke="#d97aa2" strokeWidth="1.8" />
          <ellipse cx="0" cy="3" rx="19" ry="7" fill="#fff7fa" />
          <g transform="translate(0 13)"><path d="M0 0 l-6 -4 v8 z M0 0 l6 -4 v8 z" fill="#ff7eb6" /><circle r="2.2" fill="#ffd4e5" /></g>
        </g>
      ) : null}
      {has("bed") ? (
        <g>
          <rect x="8" y="168" width="56" height="36" rx="9" fill="#ff9fc6" stroke="#c94378" strokeWidth="1.7" />
          <rect x="13" y="163" width="24" height="14" rx="6" fill="#ffffff" stroke="#e4a6c2" strokeWidth="1.3" />
          <path d="M8 184 h56" stroke="#ffd4e5" strokeWidth="3.2" />
        </g>
      ) : null}
      {has("clock") ? (
        <g transform="translate(30 56)">
          <ellipse cx="-8" cy="-14" rx="4.4" ry="8.5" fill="#ffb8d6" stroke="#d4568a" strokeWidth="1.3" />
          <ellipse cx="8" cy="-14" rx="4.4" ry="8.5" fill="#ffb8d6" stroke="#d4568a" strokeWidth="1.3" />
          <ellipse cx="-8" cy="-14" rx="1.8" ry="4.2" fill="#ffe6f0" /><ellipse cx="8" cy="-14" rx="1.8" ry="4.2" fill="#ffe6f0" />
          <circle r="13.5" fill="#fffaf7" stroke="#ff7eb6" strokeWidth="2.4" />
          <path d="M0 -6.5 v6.5 l5.2 3" fill="none" stroke="#8f2160" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle r="1.8" fill="#ff6b9d" />
        </g>
      ) : null}
      {has("plant") ? (
        <g>
          <path d="M4 206 h18 l-2.5 -20 h-13 z" fill="#eba072" stroke="#a6623c" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="2.5" y="183" width="21" height="4.5" rx="2" fill="#f5b48a" stroke="#a6623c" strokeWidth="1.3" />
          <path d="M13 183 q-14 -19 -5 -33 q9 11 5 33 q4 -20 13 -24 q-2 14 -13 24" fill="#5ec98c" stroke="#2d8a58" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="9" cy="158" r="2.6" fill="#ff9cc6" />
        </g>
      ) : null}
      {has("ny_peach_tree") ? (
        <g transform="translate(174 196)">
          <path d="M-12 10 h24 l-3 -14 h-18 z" fill="#d93d54" stroke="#8f182c" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M0 -4 v-26 M0 -16 l-11 -10 M0 -19 l11 -8" fill="none" stroke="#7a4c32" strokeWidth="3" strokeLinecap="round" />
          {[[-11, -27], [0, -32], [11, -27], [-6, -21], [7, -20]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}><circle r="4.8" fill={i % 2 ? "#ff8ab5" : "#ffb8d6"} /><circle r="1.6" fill="#ffe066" /></g>
          ))}
        </g>
      ) : null}
      {has("desk") ? (
        <g>
          <rect x="140" y="178" width="56" height="8.5" rx="3.5" fill="#e6b082" stroke="#a66f46" strokeWidth="1.5" />
          <path d="M146 186.5 v20 M190 186.5 v20" stroke="#b87e50" strokeWidth="4.8" strokeLinecap="round" />
          <rect x="147" y="166" width="14" height="12" rx="2.5" fill="#ff8ab5" stroke="#c94378" strokeWidth="1.2" />
          <rect x="163" y="170" width="16" height="8" rx="2" fill="#8fb8ff" stroke="#4d7ec4" strokeWidth="1.2" />
        </g>
      ) : null}
      {has("tea_table") ? (
        <g transform="translate(150 176)">
          <ellipse cx="22" cy="6" rx="22" ry="7" fill="#fff7fa" stroke="#e49bb8" strokeWidth="1.6" />
          <path d="M22 13 v18 M12 31 h20" stroke="#c88a5e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="15" cy="1" r="6" fill="#ff9cc6" stroke="#c94378" strokeWidth="1.2" />
          <path d="M21 1 q4 -2 4 2 q0 3 -4 2" fill="none" stroke="#c94378" strokeWidth="1.3" />
          <rect x="26" y="-1" width="9" height="6" rx="2" fill="#fff2c2" stroke="#c98a1e" strokeWidth="1.1" />
          <circle cx="30.5" cy="-2" r="2" fill="#ff4d79" />
        </g>
      ) : null}
      {has("lamp") ? (
        has("desk") ? (
          <g>
            <path d="M186 178 v-11" stroke="#b580e6" strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="186" cy="164" rx="14" ry="8" fill="#ffe680" opacity="0.32" />
            <path d="M175 168 h22 l-4.5 -12 h-13 z" fill="#ffe07a" stroke="#c98a1e" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        ) : (
          <g>
            <ellipse cx="179" cy="154" rx="22" ry="14" fill="#ffe680" opacity="0.28" />
            <path d="M169 206 h20 M179 206 v-48" stroke="#b580e6" strokeWidth="4" strokeLinecap="round" />
            <path d="M163 160 h32 l-6 -20 h-20 z" fill="#ffe07a" stroke="#c98a1e" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M166 157 h26" stroke="#fff7cc" strokeWidth="2" strokeLinecap="round" />
          </g>
        )
      ) : null}
      <g data-rg={rg} />
    </g>
  );
}

// 6 brand-new elaborate signature action FX layers rendered inside PetArt
export function ActionFx() {
  return (
    <g className="pet-fx" aria-hidden="true">
      {/* 1. Rainbow soap bubbles (act_bubbles) */}
      <g className="pet-fx-rbubbles">
        {[[46, 134, 11, "#9be4ff"], [152, 122, 13, "#ffb8e6"], [68, 76, 9, "#b8f5d4"], [136, 68, 10, "#ffe49e"], [100, 44, 12, "#d0b8ff"], [164, 162, 7.5, "#9be4ff"]].map(([x, y, r, c], i) => (
          <g key={i} className="pet-fx-bit">
            <circle cx={Number(x)} cy={Number(y)} r={Number(r)} fill={String(c)} fillOpacity="0.42" stroke={String(c)} strokeWidth="1.8" />
            <path d={`M${Number(x) - Number(r) * 0.45} ${Number(y) - Number(r) * 0.3} a${Number(r) * 0.4} ${Number(r) * 0.4} 0 0 1 ${Number(r) * 0.55} -${Number(r) * 0.15}`} fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {/* 2. Heart shower (act_hearts) */}
      <g className="pet-fx-hshower">
        {[[44, 52, 1.1, "#ff5c93"], [78, 34, 0.9, "#ff8ab5"], [118, 28, 1.2, "#ff4d79"], [154, 48, 1.0, "#ff9c86"], [60, 88, 0.85, "#ff7eb6"], [144, 92, 0.95, "#e63562"]].map(([x, y, s, c], i) => (
          <path key={i} className="pet-fx-bit" transform={`translate(${x} ${y}) scale(${s})`} d="M0 10 l-8 -8 a5 5 0 0 1 8 -4.5 a5 5 0 0 1 8 4.5 z" fill={String(c)} stroke="#fff" strokeWidth="1" />
        ))}
      </g>
      {/* 3. Musical concert (act_music) */}
      <g className="pet-fx-concert">
        {[[48, 84, "#ff5c93", "♪"], [148, 72, "#7c58c4", "♫"], [74, 44, "#ff9c42", "♪"], [132, 42, "#38b89a", "♬"], [162, 118, "#ff6b9d", "♪"]].map(([x, y, c, ch], i) => (
          <text key={i} className="pet-fx-bit" x={Number(x)} y={Number(y)} fontSize="22" fontWeight="900" fill={String(c)} stroke="#fff" strokeWidth="0.6">{ch}</text>
        ))}
      </g>
      {/* 4. Starlight magic circle (act_starmagic) */}
      <g className="pet-fx-starmagic">
        <ellipse className="pet-fx-ring" cx="100" cy="192" rx="64" ry="13" fill="none" stroke="#ffd86b" strokeWidth="2.6" strokeDasharray="6 4" />
        <ellipse className="pet-fx-ring" cx="100" cy="192" rx="48" ry="9" fill="none" stroke="#c59bff" strokeWidth="1.8" />
        {[[50, 66, "#ffe066"], [150, 62, "#c59bff"], [100, 32, "#ffe066"], [40, 128, "#9be4ff"], [162, 132, "#ff9cc6"]].map(([x, y, c], i) => (
          <path key={i} className="pet-fx-bit" d={`M${x} ${Number(y) - 9} l2.5 6.5 l6.5 2.5 l-6.5 2.5 l-2.5 6.5 l-2.5 -6.5 l-6.5 -2.5 l6.5 -2.5 z`} fill={String(c)} stroke="#fff" strokeWidth="0.8" />
        ))}
      </g>
      {/* 5. Blossom petal vortex (act_blossom) */}
      <g className="pet-fx-blossom">
        {[[42, 72, -25, "#ff9cc6"], [158, 66, 28, "#ffb8d6"], [68, 42, 12, "#ffe082"], [136, 40, -18, "#ff8ab5"], [48, 134, 35, "#ffd4e5"], [154, 136, -32, "#ff9cc6"], [100, 28, 8, "#ffb8d6"]].map(([x, y, r, c], i) => (
          <ellipse key={i} className="pet-fx-bit" cx={Number(x)} cy={Number(y)} rx="5.5" ry="9.5" transform={`rotate(${r} ${x} ${y})`} fill={String(c)} stroke="#fff" strokeWidth="0.9" />
        ))}
      </g>
      {/* 6. New Year Fireworks show (act_fireworks) */}
      <g className="pet-fx-fireworks">
        {[[38, 86, "#ff4d6d", 22], [162, 82, "#ffd447", 24], [100, 56, "#7ce8ff", 18]].map(([x, y, c, r], idx) => (
          <g key={idx} className="pet-fx-bit" transform={`translate(${x} ${y})`}>
            {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
              <path key={a} d={`M0 -4 L0 -${r}`} stroke={String(c)} strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
            <circle r="4" fill="#fff7cc" />
          </g>
        ))}
      </g>
    </g>
  );
}
