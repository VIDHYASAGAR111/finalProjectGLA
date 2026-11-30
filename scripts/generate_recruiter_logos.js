import fs from 'fs';
import path from 'path';

const outDir = path.join(process.cwd(), 'public', 'recruiters_gla');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Map of recruiter SVG logo definitions
const logos = {
  // Page 1 (Screenshot 1)
  'samsung.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" width="100%" height="100%">
    <ellipse cx="120" cy="40" rx="105" ry="32" fill="#034ea2" />
    <text x="120" y="49" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="28" letter-spacing="2" text-anchor="middle">SAMSUNG</text>
  </svg>`,

  'vip.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(15, 10)">
      <!-- VIP Stylized Red Luggage/Swoosh Crest -->
      <path d="M5 25 C10 10, 25 5, 38 12 C32 24, 20 38, 5 45 C2 38, 3 30, 5 25 Z" fill="#d8232a"/>
      <path d="M18 10 C28 2, 42 6, 46 16 C38 28, 26 40, 16 44 C22 32, 25 20, 18 10 Z" fill="#b0161c"/>
      <!-- V.I.P Text -->
      <text x="52" y="36" fill="#d8232a" font-family="'Arial Black', Arial, sans-serif" font-style="italic" font-weight="900" font-size="34" letter-spacing="1">V.I.P</text>
    </g>
  </svg>`,

  'wipro.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(100, 24)">
      <!-- Multicolor dot flower ring -->
      <circle cx="0" cy="-14" r="3.5" fill="#f47b20"/>
      <circle cx="10" cy="-10" r="3.5" fill="#e82128"/>
      <circle cx="14" cy="0" r="3.5" fill="#9b268e"/>
      <circle cx="10" cy="10" r="3.5" fill="#522e91"/>
      <circle cx="0" cy="14" r="3.5" fill="#0066b3"/>
      <circle cx="-10" cy="10" r="3.5" fill="#00a0dd"/>
      <circle cx="-14" cy="0" r="3.5" fill="#00a859"/>
      <circle cx="-10" cy="-10" r="3.5" fill="#a4cf3a"/>
      <circle cx="0" cy="0" r="4.5" fill="#2d2926"/>
    </g>
    <text x="100" y="52" fill="#2d2926" font-family="Arial, sans-serif" font-weight="bold" font-size="14" letter-spacing="2" text-anchor="middle">WIPRO</text>
    <text x="100" y="63" fill="#666666" font-family="Arial, sans-serif" font-size="7" letter-spacing="0.5" text-anchor="middle">Applying Thought</text>
  </svg>`,

  'tentimes.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 12)">
      <rect x="0" y="4" width="46" height="42" rx="6" fill="#f36c21" />
      <text x="23" y="35" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="28" text-anchor="middle">10</text>
      <text x="56" y="35" fill="#444444" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="300" font-size="30" letter-spacing="0.5">times</text>
    </g>
  </svg>`,

  'adani.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(30, 44)">
      <!-- adani multicolored brand -->
      <text x="0" y="0" font-family="'Trebuchet MS', Arial, sans-serif" font-weight="bold" font-size="38" letter-spacing="-1">
        <tspan fill="#0080c6">a</tspan>
        <tspan fill="#1e4388">d</tspan>
        <tspan fill="#243372">a</tspan>
        <tspan fill="#602868">n</tspan>
        <tspan fill="#b82662">i</tspan>
      </text>
      <text x="110" y="-18" fill="#888888" font-family="Arial, sans-serif" font-size="9">™</text>
    </g>
  </svg>`,

  'acpl.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 12)">
      <!-- Elliptical red swoosh -->
      <path d="M15 40 C-5 35, -2 15, 35 10 C85 4, 125 10, 135 25 C142 35, 130 42, 95 44" fill="none" stroke="#d8232a" stroke-width="4" />
      <path d="M12 40 C-2 36, 0 18, 32 12" fill="#d8232a" />
      <text x="70" y="34" fill="#002b66" font-family="'Arial Black', Arial, sans-serif" font-style="italic" font-weight="900" font-size="28" letter-spacing="1" text-anchor="middle">ACPL</text>
    </g>
  </svg>`,

  'algoworks.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(35, 12)">
      <!-- Geometric red icon -->
      <rect x="0" y="5" width="34" height="34" rx="6" fill="#d32027" />
      <rect x="6" y="11" width="22" height="22" rx="3" fill="#ffffff" />
      <rect x="11" y="16" width="12" height="12" rx="2" fill="#d32027" />
      <!-- Brand Name -->
      <text x="44" y="30" fill="#2b2b2b" font-family="Arial, sans-serif" font-weight="500" font-size="18" letter-spacing="0.5">Algoworks</text>
    </g>
  </svg>`,

  'mplus_solar.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(65, 8)">
      <rect x="0" y="0" width="68" height="52" rx="4" fill="#1b4b7c" />
      <!-- Grid solar lines -->
      <line x1="0" y1="26" x2="68" y2="26" stroke="#2c6ca8" stroke-width="1.5" />
      <line x1="34" y1="0" x2="34" y2="52" stroke="#2c6ca8" stroke-width="1.5" />
      <text x="34" y="24" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="22" text-anchor="middle">M<tspan font-size="15" dy="-6">+</tspan></text>
      <text x="34" y="44" fill="#f37023" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="11" letter-spacing="1.5" text-anchor="middle">SOLAR</text>
    </g>
  </svg>`,

  'adstacks.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(15, 15)">
      <!-- AS ribbon emblem -->
      <path d="M5 25 C10 10, 20 8, 25 16 C30 24, 20 32, 10 32 Z" fill="none" stroke="#d32027" stroke-width="3" />
      <path d="M22 15 C28 8, 38 12, 38 22 C38 32, 28 35, 20 30" fill="none" stroke="#0072bc" stroke-width="3" />
      <text x="48" y="28" fill="#d32027" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="20">Adstacks</text>
      <text x="145" y="27" fill="#333333" font-family="Arial, sans-serif" font-size="11">Media</text>
    </g>
  </svg>`,

  'afcons.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(20, 10)">
      <rect x="0" y="0" width="175" height="38" rx="6" fill="none" stroke="#d32027" stroke-width="3.5" />
      <text x="87" y="28" fill="#d32027" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="26" letter-spacing="2" text-anchor="middle">AFCONS</text>
      <text x="87" y="48" fill="#111111" font-family="Arial, sans-serif" font-weight="bold" font-size="7.5" letter-spacing="1" text-anchor="middle">AFCONS INFRASTRUCTURE LIMITED</text>
    </g>
  </svg>`,

  'alembic.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(20, 12)">
      <text x="80" y="26" fill="#005ca9" font-family="'Brush Script MT', 'Segoe Script', cursive, sans-serif" font-weight="bold" font-size="30" text-anchor="middle">Alembic</text>
      <!-- Green swoosh arrow -->
      <path d="M15 32 Q90 28 160 33 L148 26 M160 33 L146 38" fill="none" stroke="#00965e" stroke-width="2.5" stroke-linecap="round" />
      <text x="85" y="44" fill="#005ca9" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" letter-spacing="0.5" text-anchor="middle">— Touching Lives over 100 years —</text>
    </g>
  </svg>`,

  'alight.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 15)">
      <text x="80" y="32" fill="#000000" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="900" font-size="36" letter-spacing="-1" text-anchor="middle">alight<tspan fill="#e31837">.</tspan></text>
    </g>
  </svg>`,

  'amdocs.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 14)">
      <!-- Amdocs distinctive glyph -->
      <path d="M12 10 Q28 8 28 22 Q28 34 12 34 Q2 34 2 24 L10 24 Q10 28 16 28 Q20 28 20 22 Q20 16 14 16 L12 16 Z" fill="#d91b5c" />
      <circle cx="35" cy="30" r="4.5" fill="#fdb913" />
      <text x="46" y="32" fill="#1b1c20" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="25" letter-spacing="-0.5">amdocs</text>
    </g>
  </svg>`,

  'azure_power.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(15, 12)">
      <!-- Radiant sunburst -->
      <g stroke="#f39200" stroke-width="2">
        <line x1="18" y1="28" x2="3" y2="28" />
        <line x1="18" y1="28" x2="6" y2="17" />
        <line x1="18" y1="28" x2="11" y2="9" />
        <line x1="18" y1="28" x2="21" y2="7" />
        <line x1="18" y1="28" x2="29" y2="10" />
        <line x1="18" y1="28" x2="34" y2="18" />
      </g>
      <text x="36" y="32" fill="#0077c8" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="22">Azure Power</text>
    </g>
  </svg>`,

  'cs_electric.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(30, 8)">
      <rect x="0" y="0" width="52" height="52" fill="#0060aa" rx="3" />
      <!-- Sunburst inside blue tile -->
      <circle cx="16" cy="16" r="6" fill="#ffcc00" />
      <path d="M16 4 L16 8 M16 24 L16 28 M4 16 L8 16 M24 16 L28 16 M8 8 L11 11 M21 21 L24 24 M8 24 L11 21 M21 11 L24 8" stroke="#ffcc00" stroke-width="2" />
      <text x="24" y="44" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-size="18" font-weight="900">C&amp;S</text>
      <text x="60" y="34" fill="#0060aa" font-family="Arial, sans-serif" font-weight="bold" font-size="16">electric</text>
    </g>
  </svg>`,

  'honda.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(20, 10)">
      <text x="90" y="24" fill="#e40521" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="28" letter-spacing="2" text-anchor="middle">HONDA</text>
      <rect x="10" y="29" width="160" height="15" fill="#000000" />
      <text x="90" y="40" fill="#ffffff" font-family="Arial, sans-serif" font-weight="900" font-size="9" letter-spacing="2.5" text-anchor="middle">POWER PRODUCTS</text>
    </g>
  </svg>`,

  // Page 2 (Screenshot 3)
  'fourkites.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(15, 14)">
      <!-- 4-color diamond kite -->
      <polygon points="18,5 28,18 18,31 8,18" fill="#fdb913" />
      <polygon points="18,18 28,18 23,28 15,25" fill="#00a8b5" />
      <polygon points="18,18 8,18 12,28 18,25" fill="#e84a5f" />
      <polygon points="18,5 24,14 18,18 12,14" fill="#3f51b5" />
      <text x="36" y="27" fill="#1b2a4a" font-family="'Trebuchet MS', Arial, sans-serif" font-weight="bold" font-size="25">fourkites</text>
    </g>
  </svg>`,

  'hikeedu.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 12)">
      <!-- Mortarboard wreath -->
      <circle cx="20" cy="22" r="18" fill="none" stroke="#1d428a" stroke-width="1.5" stroke-dasharray="3,2" />
      <polygon points="20,13 31,18 20,23 9,18" fill="#1d428a" />
      <rect x="14" y="22" width="12" height="6" fill="#1d428a" />
      <text x="46" y="28" fill="#1d428a" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="20">HIKE</text>
      <text x="105" y="28" fill="#d8232a" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="20">EDU</text>
    </g>
  </svg>`,

  'hyperdart.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 20)">
      <text x="75" y="24" fill="#e95432" font-family="'Comfortaa', 'Segoe UI', Arial, sans-serif" font-weight="bold" font-size="28" text-anchor="middle">hyper<tspan fill="#ff7f50">Dart</tspan></text>
    </g>
  </svg>`,

  'hitachi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 12)">
      <text x="75" y="24" fill="#000000" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="26" letter-spacing="1.5" text-anchor="middle">HITACHI</text>
      <text x="75" y="38" fill="#222222" font-family="'Georgia', serif" font-style="italic" font-size="11" text-anchor="middle">Inspire the Next</text>
    </g>
  </svg>`,

  'kony.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(40, 10)">
      <!-- Flower petal cluster -->
      <circle cx="48" cy="10" r="4.5" fill="#f37023" />
      <circle cx="58" cy="14" r="4.5" fill="#00a88f" />
      <circle cx="58" cy="24" r="4.5" fill="#0072bc" />
      <circle cx="48" cy="22" r="4.5" fill="#8dc63f" />
      <text x="45" y="38" fill="#1b365d" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="25" text-anchor="middle">kony</text>
      <text x="45" y="48" fill="#666666" font-family="Arial, sans-serif" font-size="8" text-anchor="middle">Stay Ahead</text>
    </g>
  </svg>`,

  'lido.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(45, 16)">
      <text x="55" y="32" fill="#ef4d47" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="36" letter-spacing="2" text-anchor="middle">LiDO</text>
    </g>
  </svg>`,

  'dream11.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(60, 6)">
      <rect x="0" y="0" width="76" height="56" rx="4" fill="#e41a1c" />
      <!-- D in shield -->
      <path d="M26 12 L46 12 C54 12, 58 18, 58 26 C58 34, 54 40, 46 40 L26 40 Z M34 19 L34 33 L44 33 C48 33, 50 30, 50 26 C50 22, 48 19, 44 19 Z" fill="#ffffff" />
      <text x="38" y="51" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="8.5" letter-spacing="1" text-anchor="middle">DREAM11</text>
    </g>
  </svg>`,

  'medlife.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(30, 10)">
      <rect x="0" y="0" width="140" height="48" rx="5" fill="#f37023" />
      <!-- Running stick figure -->
      <circle cx="28" cy="18" r="3.5" fill="#ffffff" />
      <path d="M22 26 L34 26 M28 22 L28 34 M28 34 L22 42 M28 34 L34 42" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
      <text x="82" y="26" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="18" letter-spacing="1">MED</text>
      <text x="82" y="42" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="18" letter-spacing="1">LIFE</text>
    </g>
  </svg>`,

  'microsoft.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 16)">
      <!-- 4 colored tiles -->
      <rect x="0" y="4" width="16" height="16" fill="#f25022" />
      <rect x="18" y="4" width="16" height="16" fill="#7fba00" />
      <rect x="0" y="22" width="16" height="16" fill="#00a4ef" />
      <rect x="18" y="22" width="16" height="16" fill="#ffb900" />
      <!-- Microsoft text -->
      <text x="44" y="28" fill="#5e5e5e" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="24" letter-spacing="-0.5">Microsoft</text>
    </g>
  </svg>`,

  'musigma.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(65, 8)">
      <circle cx="35" cy="18" r="14" fill="#c02327" />
      <text x="35" y="24" fill="#ffffff" font-family="'Times New Roman', serif" font-weight="bold" font-size="18" text-anchor="middle">μσ</text>
      <text x="35" y="40" fill="#222222" font-family="Arial, sans-serif" font-weight="bold" font-size="10" text-anchor="middle">Mu Sigma</text>
      <text x="35" y="48" fill="#777777" font-family="Arial, sans-serif" font-size="6" letter-spacing="0.5" text-anchor="middle">DO THE MATH</text>
    </g>
  </svg>`,

  'teksystems.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 10)">
      <rect x="0" y="0" width="150" height="50" fill="#ebebeb" rx="3" />
      <!-- Arrowhead -->
      <polygon points="12,25 22,17 18,25 22,33" fill="#f37023" />
      <polygon points="18,25 28,17 24,25 28,33" fill="#004c97" />
      <text x="32" y="32" fill="#002d5b" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="18">TEK</text>
      <text x="76" y="32" fill="#002d5b" font-family="Arial, sans-serif" font-size="17">systems</text>
    </g>
  </svg>`,

  'acxiom.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 18)">
      <text x="80" y="20" fill="#0b2341" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="24" letter-spacing="-0.5" text-anchor="middle">Acxiom</text>
      <text x="80" y="36" fill="#0b2341" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="bold" font-size="15" letter-spacing="1" text-anchor="middle">Consulting</text>
    </g>
  </svg>`,

  'appinventiv.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(15, 12)">
      <rect x="0" y="4" width="38" height="38" rx="8" fill="#00186b" />
      <text x="19" y="32" fill="#00d2ff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="26" text-anchor="middle">A</text>
      <text x="46" y="30" fill="#1b1c20" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="19" letter-spacing="-0.5">ppinventiv</text>
    </g>
  </svg>`,

  'astrea.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 12)">
      <!-- Cyan 3D Ribbon -->
      <path d="M12 34 L32 6 L44 34 Z" fill="#00b4d8" />
      <path d="M22 34 L32 18 L38 34 Z" fill="#ffffff" />
      <rect x="25" y="32" width="55" height="4" rx="2" fill="#00b4d8" />
      <text x="88" y="34" fill="#0077b6" font-family="Arial, sans-serif" font-weight="bold" font-size="11" letter-spacing="1.5">ASTREA IT</text>
    </g>
  </svg>`,

  'berger.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(50, 8)">
      <path d="M5 6 L95 6 L88 40 L50 52 L12 40 Z" fill="#fffbe6" stroke="#2b3990" stroke-width="2" />
      <text x="50" y="14" fill="#666666" font-family="Arial, sans-serif" font-size="5.5" text-anchor="middle">Since 1760</text>
      <text x="50" y="24" fill="#d8232a" font-family="'Brush Script MT', cursive, serif" font-size="13" text-anchor="middle">Lewis</text>
      <text x="50" y="36" fill="#0b2341" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="16" letter-spacing="1" text-anchor="middle">Berger</text>
      <text x="50" y="44" fill="#333333" font-family="Arial, sans-serif" font-size="4.5" text-anchor="middle">Paint your imagination</text>
    </g>
  </svg>`,

  'bt.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(45, 12)">
      <text x="18" y="34" fill="#002d72" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="34">BT</text>
      <!-- Multicolor glowing sphere -->
      <circle cx="70" cy="24" r="16" fill="#6a2a82" />
      <circle cx="75" cy="20" r="11" fill="#0072ce" opacity="0.8" />
      <circle cx="66" cy="28" r="9" fill="#00a859" opacity="0.7" />
      <circle cx="80" cy="26" r="6" fill="#f37023" opacity="0.8" />
    </g>
  </svg>`,

  // Page 3 (Screenshot 2)
  'oppo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 8)">
      <rect x="0" y="0" width="160" height="54" rx="4" fill="#008253" />
      <text x="80" y="38" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="32" letter-spacing="-1" text-anchor="middle">oppo</text>
    </g>
  </svg>`,

  'padmini_vna.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(15, 10)">
      <rect x="4" y="4" width="28" height="28" fill="none" stroke="#d32027" stroke-width="2" />
      <polygon points="12,12 24,12 18,24" fill="#d32027" />
      <text x="38" y="20" fill="#d32027" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="14">PADMINI VNA</text>
      <text x="38" y="34" fill="#222222" font-family="Arial, sans-serif" font-weight="bold" font-size="9">Mechatronics Pvt Ltd.</text>
    </g>
  </svg>`,

  'osram.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 15)">
      <text x="60" y="32" fill="#f37023" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="28" letter-spacing="1" text-anchor="middle">OSRAM</text>
      <!-- Bulb circle -->
      <circle cx="130" cy="22" r="16" fill="#f37023" />
      <path d="M125 18 C125 14, 135 14, 135 18 C135 22, 132 23, 132 26 L128 26 C128 23, 125 22, 125 18 Z" fill="#ffffff" />
      <rect x="128" y="27" width="4" height="2" fill="#ffffff" />
    </g>
  </svg>`,

  'secure_meters.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 14)">
      <!-- Bird wings -->
      <path d="M110 8 Q120 4 128 6 Q122 10 115 12 Z" fill="#4a154b" />
      <text x="75" y="34" fill="#4a154b" font-family="'Arial Black', Arial, sans-serif" font-style="italic" font-weight="900" font-size="30" letter-spacing="1" text-anchor="middle">SECURE</text>
    </g>
  </svg>`,

  'sify.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(45, 12)">
      <text x="50" y="38" fill="#8dc63f" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="38" letter-spacing="-1" text-anchor="middle">sify</text>
      <rect x="85" y="10" width="6" height="6" fill="#8dc63f" />
    </g>
  </svg>`,

  'vvdn.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 12)">
      <!-- 3D Cyan Diamond -->
      <polygon points="20,8 36,16 20,24 4,16" fill="#00b4d8" />
      <polygon points="4,16 20,24 20,38 4,30" fill="#0077b6" />
      <polygon points="20,24 36,16 36,30 20,38" fill="#90e0ef" />
      <text x="44" y="26" fill="#03045e" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="22">VVDN</text>
      <text x="44" y="37" fill="#03045e" font-family="Arial, sans-serif" font-weight="bold" font-size="7.5" letter-spacing="1.5">TECHNOLOGIES</text>
    </g>
  </svg>`,

  'zia_semi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(15, 12)">
      <!-- Hexagonal Zia crest -->
      <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" fill="none" stroke="#d32027" stroke-width="2" />
      <text x="18" y="22" fill="#005ca9" font-family="Arial, sans-serif" font-weight="bold" font-size="10" text-anchor="middle">ZIA</text>
      <text x="36" y="20" fill="#d32027" font-family="'Arial', sans-serif" font-style="italic" font-weight="bold" font-size="14">Zia Semiconductor</text>
      <text x="60" y="32" fill="#005ca9" font-family="'Brush Script MT', cursive, sans-serif" font-size="11">Complete Ip Solutions</text>
    </g>
  </svg>`,

  'windmoller.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(60, 6)">
      <circle cx="40" cy="20" r="16" fill="#d8232a" />
      <!-- House / Spire icon -->
      <path d="M40 8 L30 18 L34 18 L34 28 L46 28 L46 18 L50 18 Z M40 18 L37 21 L43 21 Z" fill="#ffffff" />
      <text x="40" y="44" fill="#000000" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="7" letter-spacing="0.5" text-anchor="middle">WINDMÖLLER</text>
      <text x="40" y="52" fill="#000000" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="7" letter-spacing="0.5" text-anchor="middle">&amp; HÖLSCHER</text>
    </g>
  </svg>`,

  'elgi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(45, 12)">
      <text x="50" y="30" fill="#000000" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="28" letter-spacing="1" text-anchor="middle">ELG<tspan fill="#d8232a">i</tspan></text>
      <rect x="74" y="10" width="5" height="5" fill="#d8232a" />
      <text x="50" y="44" fill="#333333" font-family="Arial, sans-serif" font-size="10" font-weight="bold" text-anchor="middle">Always Better.</text>
    </g>
  </svg>`,

  'isgec.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 10)">
      <rect x="25" y="4" width="110" height="30" rx="6" fill="none" stroke="#005ca9" stroke-width="2.5" />
      <text x="80" y="26" fill="#005ca9" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="22" letter-spacing="1" text-anchor="middle">ISGEC</text>
      <text x="80" y="44" fill="#111111" font-family="Arial, sans-serif" font-weight="bold" font-size="7.5" text-anchor="middle">ISGEC HEAVY ENGINEERING LTD.</text>
    </g>
  </svg>`,

  'ultratech.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 8)">
      <rect x="0" y="0" width="160" height="54" rx="3" fill="#ffdd00" />
      <text x="80" y="28" fill="#000000" font-family="'Arial Black', Arial, sans-serif" font-style="italic" font-weight="900" font-size="22" letter-spacing="-0.5" text-anchor="middle">UltraTech</text>
      <rect x="15" y="34" width="130" height="12" fill="#000000" />
      <text x="80" y="43" fill="#ffffff" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="9" letter-spacing="3" text-anchor="middle">CEMENT</text>
    </g>
  </svg>`,

  'army_public_school.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(70, 4)">
      <!-- Classic School Shield -->
      <path d="M5 6 L55 6 L55 38 C55 48, 30 58, 30 58 C30 58, 5 48, 5 38 Z" fill="#1b365d" stroke="#fdb913" stroke-width="2" />
      <path d="M5 6 L30 6 L30 58 C30 58, 5 48, 5 38 Z" fill="#d32027" />
      <!-- Crossed swords and flame -->
      <line x1="18" y1="18" x2="42" y2="40" stroke="#fdb913" stroke-width="2" />
      <line x1="42" y1="18" x2="18" y2="40" stroke="#fdb913" stroke-width="2" />
      <circle cx="30" cy="24" r="5" fill="#fdb913" />
      <!-- Banner -->
      <rect x="0" y="52" width="60" height="10" fill="#ffd100" rx="2" />
      <text x="30" y="59" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="5" text-anchor="middle">TRUTH IS GOD BENGDUBI</text>
    </g>
  </svg>`,

  'damco.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(30, 16)">
      <text x="35" y="30" fill="#78be20" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="30" letter-spacing="1">DAM</text>
      <text x="105" y="30" fill="#002b66" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="30" letter-spacing="1">CO</text>
    </g>
  </svg>`,

  'edukyu.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 14)">
      <text x="75" y="30" fill="#008080" font-family="'Trebuchet MS', Arial, sans-serif" font-weight="bold" font-size="28" text-anchor="middle">EduKyū</text>
      <!-- Graduation cap perched on u -->
      <polygon points="106,6 114,10 106,14 98,10" fill="#004d40" />
      <line x1="114" y1="10" x2="114" y2="16" stroke="#004d40" stroke-width="1.5" />
    </g>
  </svg>`,

  'farelabs.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(20, 12)">
      <!-- Teardrop flask node -->
      <circle cx="16" cy="22" r="8" fill="#0072ce" />
      <circle cx="28" cy="14" r="5" fill="#8dc63f" />
      <text x="40" y="24" fill="#1b2a4a" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="19">FARELABS</text>
      <text x="40" y="36" fill="#555555" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold">FOOD ANALYSIS &amp; RESEARCH LABORATORY</text>
    </g>
  </svg>`,

  'finstem.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 12)">
      <!-- Swirling dynamic wings -->
      <circle cx="20" cy="22" r="14" fill="#3a4b58" />
      <path d="M12 18 C16 10, 28 14, 28 26 C28 32, 22 34, 18 30" fill="#ffffff" />
      <text x="42" y="24" fill="#1e2d3b" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="17">FINSTEM</text>
      <text x="42" y="36" fill="#3a4b58" font-family="Arial, sans-serif" font-weight="bold" font-size="11" letter-spacing="1.5">GROUP</text>
    </g>
  </svg>`,

  'hpe.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
    <g transform="translate(15, 12)">
      <rect x="0" y="10" width="28" height="24" fill="none" stroke="#01a982" stroke-width="4" />
      <text x="36" y="24" fill="#000000" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="bold" font-size="15">Hewlett Packard</text>
      <text x="36" y="38" fill="#444444" font-family="'Helvetica Neue', Arial, sans-serif" font-size="11">Enterprise</text>
    </g>
  </svg>`,

  'infogain.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(30, 14)">
      <circle cx="16" cy="14" r="4.5" fill="#0099d8" />
      <path d="M10 24 Q18 20 18 34" stroke="#777777" stroke-width="2.5" fill="none" />
      <text x="26" y="30" fill="#1b1c20" font-family="'Trebuchet MS', Arial, sans-serif" font-size="24" font-weight="bold">infogain</text>
    </g>
  </svg>`,

  'kalpataru.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 70" width="100%" height="100%">
    <g transform="translate(25, 12)">
      <rect x="0" y="4" width="36" height="36" fill="#0080a5" rx="3" />
      <!-- Tree emblem inside -->
      <circle cx="18" cy="18" r="8" fill="none" stroke="#ffffff" stroke-width="2" />
      <line x1="18" y1="26" x2="18" y2="34" stroke="#ffffff" stroke-width="2" />
      <text x="44" y="28" fill="#005570" font-family="'Arial Black', Arial, sans-serif" font-weight="900" font-size="17" letter-spacing="1">KALPA-TARU</text>
    </g>
  </svg>`,
};

for (const [filename, content] of Object.entries(logos)) {
  const filePath = path.join(outDir, filename);
  fs.writeFileSync(filePath, content.trim(), 'utf8');
  console.log(`Generated ${filename}`);
}

console.log('All recruiter logo SVGs generated successfully!');
