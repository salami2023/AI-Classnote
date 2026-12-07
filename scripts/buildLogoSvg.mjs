// Script to generate pixel-accurate Beacon Hill Schools logo SVG matching attachment
import fs from 'fs';

function generateLeaf(cx, cy, rx, ry, angle, color = '#1B8738') {
  return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${angle.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${color}" />`;
}

function generateLaurelWreath() {
  const leftLeaves = [];
  const rightLeaves = [];

  // Left branch points along the curve from bottom (near book) to top
  // Points: (180, 395) -> (100, 350) -> (68, 270) -> (85, 195) -> (132, 145)
  const leftKeyPoints = [
    { x: 180, y: 395, angle: 70 },
    { x: 155, y: 380, angle: 65 },
    { x: 130, y: 358, angle: 55 },
    { x: 108, y: 332, angle: 45 },
    { x: 90, y: 302, angle: 30 },
    { x: 78, y: 270, angle: 15 },
    { x: 74, y: 236, angle: 0 },
    { x: 78, y: 202, angle: -18 },
    { x: 88, y: 172, angle: -35 },
    { x: 104, y: 148, angle: -50 },
    { x: 125, y: 132, angle: -65 },
  ];

  for (const pt of leftKeyPoints) {
    // Outer leaf pointing out
    const rad = (pt.angle * Math.PI) / 180;
    const nx = Math.cos(rad);
    const ny = Math.sin(rad);
    
    // Outer leaf
    leftLeaves.push(generateLeaf(pt.x - ny * 8, pt.y + nx * 8, 16, 6.5, pt.angle + 30));
    // Inner leaf
    leftLeaves.push(generateLeaf(pt.x + ny * 8, pt.y - nx * 8, 14, 5.5, pt.angle - 15));

    // Mirror to right branch
    const rx = 500 - pt.x;
    const ry = pt.y;
    const rAngle = -pt.angle;
    rightLeaves.push(generateLeaf(rx + ny * 8, ry + nx * 8, 16, 6.5, rAngle - 30));
    rightLeaves.push(generateLeaf(rx - ny * 8, ry - nx * 8, 14, 5.5, rAngle + 15));
  }

  return `
    <!-- Left Branch Stem -->
    <path d="M 182,398 C 65,340 58,210 134,136" fill="none" stroke="#1B8738" stroke-width="4.5" stroke-linecap="round" />
    ${leftLeaves.join('\n    ')}

    <!-- Right Branch Stem -->
    <path d="M 318,398 C 435,340 442,210 366,136" fill="none" stroke="#1B8738" stroke-width="4.5" stroke-linecap="round" />
    ${rightLeaves.join('\n    ')}
  `;
}

export function buildBeaconHillLogoSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <!-- Top Arc for BEACON HILL SCHOOLS -->
    <path id="topTextArc" d="M 46,250 A 204,204 0 0,1 454,250" fill="none" />
  </defs>

  <!-- Clean Background -->
  <circle cx="250" cy="250" r="248" fill="#FFFFFF" />

  <!-- Outer Crimson Red Circular Border -->
  <circle cx="250" cy="250" r="242" fill="none" stroke="#CC1E24" stroke-width="6.5" />

  <!-- School Name Curved on Top: BEACON HILL SCHOOLS -->
  <text fill="#1A2B5E" font-family="'Arial Black', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif" font-weight="900" font-size="39" letter-spacing="4">
    <textPath href="#topTextArc" startOffset="50%" text-anchor="middle">
      BEACON HILL SCHOOLS
    </textPath>
  </text>

  <!-- Laurel Wreath Framing the Center -->
  <g id="laurel-wreath">
    ${generateLaurelWreath()}
  </g>

  <!-- Central Academic Tower / Beacon -->
  <!-- 1. Red Roof Pointed Cone -->
  <polygon points="250,96 228,142 272,142" fill="#CC1E24" />

  <!-- 2. Navy Blue Column Shaft -->
  <rect x="231" y="149" width="38" height="136" fill="#1A2B5E" rx="1.5" />

  <!-- 4 White Square Windows -->
  <rect x="242" y="163" width="16" height="14" fill="#FFFFFF" />
  <rect x="242" y="193" width="16" height="14" fill="#FFFFFF" />
  <rect x="242" y="223" width="16" height="14" fill="#FFFFFF" />
  <rect x="242" y="253" width="16" height="14" fill="#FFFFFF" />

  <!-- 3. Red Base Arch with White Doorway Triangle -->
  <polygon points="231,289 269,289 269,332 231,332" fill="#CC1E24" />
  <polygon points="250,296 238,326 262,326" fill="#FFFFFF" />

  <!-- Open Book of Knowledge -->
  <g id="open-book">
    <!-- Green Cover Outline -->
    <path d="M 174,346 C 210,334 246,343 250,346 C 254,343 290,334 326,346 L 328,426 C 290,414 254,423 250,426 C 246,423 210,414 172,426 Z" fill="#1B8738" stroke="#1B8738" stroke-width="4.5" stroke-linejoin="round" />
    
    <!-- White Left Open Page -->
    <path d="M 178,342 C 210,330 245,339 248,342 L 248,420 C 245,417 210,408 178,420 Z" fill="#FFFFFF" stroke="#1B8738" stroke-width="3" stroke-linejoin="round" />
    
    <!-- White Right Open Page -->
    <path d="M 322,342 C 290,330 255,339 252,342 L 252,420 C 255,417 290,408 322,420 Z" fill="#FFFFFF" stroke="#1B8738" stroke-width="3" stroke-linejoin="round" />

    <!-- Ruled Blue Lines on Left Page -->
    <line x1="188" y1="354" x2="238" y2="349" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="362" x2="238" y2="357" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="370" x2="238" y2="365" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="378" x2="238" y2="373" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="386" x2="238" y2="381" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="394" x2="238" y2="389" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="402" x2="238" y2="397" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="188" y1="410" x2="238" y2="405" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />

    <!-- Ruled Blue Lines on Right Page -->
    <line x1="262" y1="349" x2="312" y2="354" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="357" x2="312" y2="362" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="365" x2="312" y2="370" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="373" x2="312" y2="378" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="381" x2="312" y2="386" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="389" x2="312" y2="394" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="397" x2="312" y2="402" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
    <line x1="262" y1="405" x2="312" y2="410" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round" />
  </g>

  <!-- Bottom School Motto: ...vessel to succes -->
  <text x="250" y="462" text-anchor="middle" fill="#CC1E24" font-family="'Georgia', 'Times New Roman', serif" font-style="italic" font-size="27" font-weight="bold" letter-spacing="0.5">
    ...vessel to succes
  </text>
</svg>`;
}

const svg = buildBeaconHillLogoSvg();
fs.writeFileSync('public/beacon_hill_logo.svg', svg);
fs.writeFileSync('public/logo.svg', svg);
console.log('Successfully generated public/beacon_hill_logo.svg');
