import { QRPatternType } from '../types';

/**
 * Finds a node value from the nodes record using exact, alias, and normalized matching.
 */
function findValueInNodes(
  nodes: Record<string, number | string> | undefined,
  primaryKey: string,
  aliases: string[]
): number | string | undefined {
  if (!nodes || typeof nodes !== 'object') return undefined;

  const candidateKeys = [primaryKey, ...aliases];

  // 1. Exact match
  for (const k of candidateKeys) {
    if (nodes[k] !== undefined && nodes[k] !== null && String(nodes[k]).trim() !== '') {
      return nodes[k];
    }
  }

  // 2. Normalized match (lowercase, no underscore, no hyphen, no space)
  const normMap = new Map<string, string>();
  for (const rawKey of Object.keys(nodes)) {
    normMap.set(rawKey.toLowerCase().replace(/[_\-\s]/g, ''), rawKey);
  }

  for (const k of candidateKeys) {
    const norm = k.toLowerCase().replace(/[_\-\s]/g, '');
    const matchedRawKey = normMap.get(norm);
    if (matchedRawKey && nodes[matchedRawKey] !== undefined) {
      return nodes[matchedRawKey];
    }
  }

  return undefined;
}

/**
 * Determines whether a given node position is the designated missing item for a question.
 * In samples, missingKey is undefined so this returns false for all nodes.
 */
function isTargetMissingNode(
  primaryKey: string,
  aliases: string[],
  missingKey?: string
): boolean {
  if (!missingKey || typeof missingKey !== 'string') return false;
  const targetNorm = missingKey.toLowerCase().replace(/[_\-\s]/g, '');
  const candidateKeys = [primaryKey, ...aliases];
  return candidateKeys.some(
    (k) => k.toLowerCase().replace(/[_\-\s]/g, '') === targetNorm
  );
}

/**
 * Renders a crisp vector SVG markup for a Quantitative Reasoning diagram.
 * 
 * CORE REQUIREMENT:
 * Only the designated missing value will have a question mark ('?') with amber highlight.
 * ALL other values are visible numbers so pupils can use them to calculate the missing value!
 */
export function renderQRPatternSvg(
  patternType: QRPatternType,
  nodes: Record<string, number | string> = {},
  missingKey?: string,
  customSvg?: string,
  width: number = 220,
  height: number = 200
): string {
  // If custom SVG provided and non-empty, sanitize and return
  if (customSvg && customSvg.includes('<svg')) {
    let clean = customSvg.trim();
    if (!clean.includes('xmlns=')) {
      clean = clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return clean;
  }

  // Helper to format node value with strict enforcement:
  // ONLY the designated missingKey can ever be '?'.
  // Every other node MUST be a visible number (using node value or sensible numeric fallback).
  const getNode = (
    primaryKey: string,
    aliases: string[],
    fallbackVal: number | string
  ): { text: string; isMissing: boolean } => {
    const isMissing = isTargetMissingNode(primaryKey, aliases, missingKey);

    if (isMissing) {
      return { text: '?', isMissing: true };
    }

    const val = findValueInNodes(nodes, primaryKey, aliases);

    // If node exists and is not '?'
    if (val !== undefined && val !== null && String(val).trim() !== '' && String(val).trim() !== '?') {
      return { text: String(val).trim(), isMissing: false };
    }

    // Never render '?' for a non-missing node; fallback to concrete visible number
    return { text: String(fallbackVal), isMissing: false };
  };

  // Node styling colors
  const normalFill = '#ffffff';
  const normalStroke = '#1e293b';
  const normalText = '#0f172a';
  const missingFill = '#fef3c7'; // warm amber highlight
  const missingStroke = '#d97706';
  const missingText = '#b45309';

  switch (patternType) {
    case 'triangle_vertex_center': {
      // 3 vertices + 1 center
      const top = getNode('top', ['apex', 'top_vertex', 'v1', 'a', 'first', 'node_1', '1'], 3);
      const bLeft = getNode('bottom_left', ['bottomleft', 'bottom-left', 'bleft', 'b_left', 'left', 'v2', 'b', 'node_2', '2'], 5);
      const bRight = getNode('bottom_right', ['bottomright', 'bottom-right', 'bright', 'b_right', 'right', 'v3', 'c', 'node_3', '3'], 7);
      const center = getNode('center', ['centre', 'middle', 'mid', 'target', 'hub', 'result', 'inside', 'v4', 'd', 'node_4', '4'], 36);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <defs>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#0f172a" flood-opacity="0.08"/>
    </filter>
  </defs>

  <!-- Connecting Triangle Frame -->
  <polygon points="110,36 42,162 178,162" fill="#f8fafc" stroke="#334155" stroke-width="2.5" stroke-linejoin="round" />
  
  <!-- Dashed spokes to center -->
  <line x1="110" y1="36" x2="110" y2="116" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,3" />
  <line x1="42" y1="162" x2="110" y2="116" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,3" />
  <line x1="178" y1="162" x2="110" y2="116" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,3" />

  <!-- Top Vertex Circle -->
  <circle cx="110" cy="36" r="22" fill="${top.isMissing ? missingFill : normalFill}" stroke="${top.isMissing ? missingStroke : normalStroke}" stroke-width="${top.isMissing ? 2.5 : 2}" filter="url(#shadow)"/>
  <text x="110" y="43" text-anchor="middle" font-size="${top.isMissing ? 22 : 16}" font-weight="700" fill="${top.isMissing ? missingText : normalText}">${top.text}</text>

  <!-- Bottom-Left Vertex Circle -->
  <circle cx="42" cy="162" r="22" fill="${bLeft.isMissing ? missingFill : normalFill}" stroke="${bLeft.isMissing ? missingStroke : normalStroke}" stroke-width="${bLeft.isMissing ? 2.5 : 2}" filter="url(#shadow)"/>
  <text x="42" y="169" text-anchor="middle" font-size="${bLeft.isMissing ? 22 : 16}" font-weight="700" fill="${bLeft.isMissing ? missingText : normalText}">${bLeft.text}</text>

  <!-- Bottom-Right Vertex Circle -->
  <circle cx="178" cy="162" r="22" fill="${bRight.isMissing ? missingFill : normalFill}" stroke="${bRight.isMissing ? missingStroke : normalStroke}" stroke-width="${bRight.isMissing ? 2.5 : 2}" filter="url(#shadow)"/>
  <text x="178" y="169" text-anchor="middle" font-size="${bRight.isMissing ? 22 : 16}" font-weight="700" fill="${bRight.isMissing ? missingText : normalText}">${bRight.text}</text>

  <!-- Center Circle / Solution Hub -->
  <circle cx="110" cy="116" r="24" fill="${center.isMissing ? missingFill : '#eff6ff'}" stroke="${center.isMissing ? missingStroke : '#1d4ed8'}" stroke-width="${center.isMissing ? 2.5 : 2.5}" filter="url(#shadow)"/>
  <text x="110" y="124" text-anchor="middle" font-size="${center.isMissing ? 24 : 17}" font-weight="800" fill="${center.isMissing ? missingText : '#1e3a8a'}">${center.text}</text>
</svg>`.trim();
    }

    case 'cross_four_wings': {
      // 4 outer circles + 1 center box
      const top = getNode('top', ['north', 'up', 'v1', 'a', '1'], 4);
      const bottom = getNode('bottom', ['south', 'down', 'v2', 'b', '2'], 5);
      const left = getNode('left', ['west', 'v3', 'c', '3'], 3);
      const right = getNode('right', ['east', 'v4', 'd', '4'], 6);
      const center = getNode('center', ['centre', 'middle', 'mid', 'hub', 'box', 'target', 'e', '5'], 38);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Connecting Cross Bars -->
  <line x1="110" y1="32" x2="110" y2="168" stroke="#334155" stroke-width="3" />
  <line x1="36" y1="100" x2="184" y2="100" stroke="#334155" stroke-width="3" />

  <!-- Top Circle -->
  <circle cx="110" cy="32" r="20" fill="${top.isMissing ? missingFill : normalFill}" stroke="${top.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="110" y="38" text-anchor="middle" font-size="${top.isMissing ? 20 : 15}" font-weight="700" fill="${top.isMissing ? missingText : normalText}">${top.text}</text>

  <!-- Bottom Circle -->
  <circle cx="110" cy="168" r="20" fill="${bottom.isMissing ? missingFill : normalFill}" stroke="${bottom.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="110" y="174" text-anchor="middle" font-size="${bottom.isMissing ? 20 : 15}" font-weight="700" fill="${bottom.isMissing ? missingText : normalText}">${bottom.text}</text>

  <!-- Left Circle -->
  <circle cx="36" cy="100" r="20" fill="${left.isMissing ? missingFill : normalFill}" stroke="${left.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="36" y="106" text-anchor="middle" font-size="${left.isMissing ? 20 : 15}" font-weight="700" fill="${left.isMissing ? missingText : normalText}">${left.text}</text>

  <!-- Right Circle -->
  <circle cx="184" cy="100" r="20" fill="${right.isMissing ? missingFill : normalFill}" stroke="${right.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="184" y="106" text-anchor="middle" font-size="${right.isMissing ? 20 : 15}" font-weight="700" fill="${right.isMissing ? missingText : normalText}">${right.text}</text>

  <!-- Center Rounded Box -->
  <rect x="85" y="75" width="50" height="50" rx="10" fill="${center.isMissing ? missingFill : '#ecfdf5'}" stroke="${center.isMissing ? missingStroke : '#059669'}" stroke-width="2.5" />
  <text x="110" y="107" text-anchor="middle" font-size="${center.isMissing ? 24 : 17}" font-weight="800" fill="${center.isMissing ? missingText : '#065f46'}">${center.text}</text>
</svg>`.trim();
    }

    case 'circle_quadrants': {
      // 4 quadrants + optional center
      const tl = getNode('top_left', ['topleft', 'top-left', 'tl', 'q1', 'quadrant_1', 'a', '1'], 6);
      const tr = getNode('top_right', ['topright', 'top-right', 'tr', 'q2', 'quadrant_2', 'b', '2'], 4);
      const bl = getNode('bottom_left', ['bottomleft', 'bottom-left', 'bl', 'q3', 'quadrant_3', 'c', '3'], 9);
      const br = getNode('bottom_right', ['bottomright', 'bottom-right', 'br', 'q4', 'quadrant_4', 'd', '4'], 15);
      const hasCenter = findValueInNodes(nodes, 'center', ['centre', 'mid', 'hub', 'e', '5']) !== undefined || missingKey === 'center';
      const center = hasCenter ? getNode('center', ['centre', 'middle', 'mid', 'hub', 'e', '5'], 24) : null;

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Outer Wheel -->
  <circle cx="110" cy="100" r="82" fill="#f8fafc" stroke="#1e293b" stroke-width="3" />
  
  <!-- Quadrant dividing cross -->
  <line x1="110" y1="18" x2="110" y2="182" stroke="#1e293b" stroke-width="2.5" />
  <line x1="28" y1="100" x2="192" y2="100" stroke="#1e293b" stroke-width="2.5" />

  <!-- Quadrant text values -->
  <!-- Top Left -->
  <rect x="52" y="44" width="38" height="34" rx="8" fill="${tl.isMissing ? missingFill : '#ffffff'}" stroke="${tl.isMissing ? missingStroke : '#cbd5e1'}" stroke-width="${tl.isMissing ? 2 : 1}" />
  <text x="71" y="67" text-anchor="middle" font-size="${tl.isMissing ? 20 : 16}" font-weight="700" fill="${tl.isMissing ? missingText : normalText}">${tl.text}</text>

  <!-- Top Right -->
  <rect x="130" y="44" width="38" height="34" rx="8" fill="${tr.isMissing ? missingFill : '#ffffff'}" stroke="${tr.isMissing ? missingStroke : '#cbd5e1'}" stroke-width="${tr.isMissing ? 2 : 1}" />
  <text x="149" y="67" text-anchor="middle" font-size="${tr.isMissing ? 20 : 16}" font-weight="700" fill="${tr.isMissing ? missingText : normalText}">${tr.text}</text>

  <!-- Bottom Left -->
  <rect x="52" y="122" width="38" height="34" rx="8" fill="${bl.isMissing ? missingFill : '#ffffff'}" stroke="${bl.isMissing ? missingStroke : '#cbd5e1'}" stroke-width="${bl.isMissing ? 2 : 1}" />
  <text x="71" y="145" text-anchor="middle" font-size="${bl.isMissing ? 20 : 16}" font-weight="700" fill="${bl.isMissing ? missingText : normalText}">${bl.text}</text>

  <!-- Bottom Right -->
  <rect x="130" y="122" width="38" height="34" rx="8" fill="${br.isMissing ? missingFill : '#ffffff'}" stroke="${br.isMissing ? missingStroke : '#cbd5e1'}" stroke-width="${br.isMissing ? 2 : 1}" />
  <text x="149" y="145" text-anchor="middle" font-size="${br.isMissing ? 20 : 16}" font-weight="700" fill="${br.isMissing ? missingText : normalText}">${br.text}</text>

  ${
    center
      ? `
  <circle cx="110" cy="100" r="22" fill="${center.isMissing ? missingFill : '#f1f5f9'}" stroke="${center.isMissing ? missingStroke : '#334155'}" stroke-width="2.5" />
  <text x="110" y="107" text-anchor="middle" font-size="${center.isMissing ? 22 : 15}" font-weight="800" fill="${center.isMissing ? missingText : '#0f172a'}">${center.text}</text>
  `
      : ''
  }
</svg>`.trim();
    }

    case 'pyramid_bricks': {
      // 3 Tiers of Bricks: 1 top, 2 middle, 3 bottom
      const b1 = getNode('bottom_1', ['bottom1', 'b1', 'row3_1', '1'], 4);
      const b2 = getNode('bottom_2', ['bottom2', 'b2', 'row3_2', '2'], 7);
      const b3 = getNode('bottom_3', ['bottom3', 'b3', 'row3_3', '3'], 3);
      const m1 = getNode('mid_1', ['mid1', 'middle_1', 'middle1', 'm1', 'row2_1', '4'], 11);
      const m2 = getNode('mid_2', ['mid2', 'middle_2', 'middle2', 'm2', 'row2_2', '5'], 10);
      const top = getNode('top', ['apex', 'row1', 'tier1', 'brick_top', 'top_1', 't1', '6'], 21);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Tier 1: Top (1 brick) -->
  <rect x="80" y="24" width="60" height="42" rx="4" fill="${top.isMissing ? missingFill : '#e0e7ff'}" stroke="${top.isMissing ? missingStroke : '#3730a3'}" stroke-width="2.5" />
  <text x="110" y="52" text-anchor="middle" font-size="${top.isMissing ? 24 : 17}" font-weight="800" fill="${top.isMissing ? missingText : '#312e81'}">${top.text}</text>

  <!-- Tier 2: Middle (2 bricks) -->
  <rect x="48" y="74" width="58" height="42" rx="4" fill="${m1.isMissing ? missingFill : normalFill}" stroke="${m1.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="77" y="102" text-anchor="middle" font-size="${m1.isMissing ? 22 : 16}" font-weight="700" fill="${m1.isMissing ? missingText : normalText}">${m1.text}</text>

  <rect x="114" y="74" width="58" height="42" rx="4" fill="${m2.isMissing ? missingFill : normalFill}" stroke="${m2.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="143" y="102" text-anchor="middle" font-size="${m2.isMissing ? 22 : 16}" font-weight="700" fill="${m2.isMissing ? missingText : normalText}">${m2.text}</text>

  <!-- Tier 3: Bottom (3 bricks) -->
  <rect x="18" y="124" width="56" height="44" rx="4" fill="${b1.isMissing ? missingFill : normalFill}" stroke="${b1.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="46" y="152" text-anchor="middle" font-size="${b1.isMissing ? 22 : 16}" font-weight="700" fill="${b1.isMissing ? missingText : normalText}">${b1.text}</text>

  <rect x="82" y="124" width="56" height="44" rx="4" fill="${b2.isMissing ? missingFill : normalFill}" stroke="${b2.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="110" y="152" text-anchor="middle" font-size="${b2.isMissing ? 22 : 16}" font-weight="700" fill="${b2.isMissing ? missingText : normalText}">${b2.text}</text>

  <rect x="146" y="124" width="56" height="44" rx="4" fill="${b3.isMissing ? missingFill : normalFill}" stroke="${b3.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="174" y="152" text-anchor="middle" font-size="${b3.isMissing ? 22 : 16}" font-weight="700" fill="${b3.isMissing ? missingText : normalText}">${b3.text}</text>
</svg>`.trim();
    }

    case 'linked_circles_dumbbell': {
      // Two outer circles linked by center bridge
      const left = getNode('left', ['circle_left', 'left_circle', 'circle1', 'c1', 'a', '1'], 5);
      const right = getNode('right', ['circle_right', 'right_circle', 'circle2', 'c2', 'b', '2'], 8);
      const bridge = getNode('center', ['centre', 'bridge', 'middle', 'mid', 'box', 'bar', 'c', '3'], 23);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Connecting Bar -->
  <rect x="50" y="86" width="120" height="28" rx="6" fill="#f1f5f9" stroke="#334155" stroke-width="2" />
  
  <!-- Left Large Circle -->
  <circle cx="50" cy="100" r="34" fill="${left.isMissing ? missingFill : normalFill}" stroke="${left.isMissing ? missingStroke : normalStroke}" stroke-width="2.5" />
  <text x="50" y="108" text-anchor="middle" font-size="${left.isMissing ? 26 : 18}" font-weight="700" fill="${left.isMissing ? missingText : normalText}">${left.text}</text>

  <!-- Right Large Circle -->
  <circle cx="170" cy="100" r="34" fill="${right.isMissing ? missingFill : normalFill}" stroke="${right.isMissing ? missingStroke : normalStroke}" stroke-width="2.5" />
  <text x="170" y="108" text-anchor="middle" font-size="${right.isMissing ? 26 : 18}" font-weight="700" fill="${right.isMissing ? missingText : normalText}">${right.text}</text>

  <!-- Center Value / Operator Badge -->
  <rect x="90" y="80" width="40" height="40" rx="8" fill="${bridge.isMissing ? missingFill : '#ecfdf5'}" stroke="${bridge.isMissing ? missingStroke : '#059669'}" stroke-width="2" />
  <text x="110" y="106" text-anchor="middle" font-size="${bridge.isMissing ? 22 : 16}" font-weight="800" fill="${bridge.isMissing ? missingText : '#065f46'}">${bridge.text}</text>
</svg>`.trim();
    }

    case 'diamond_matrix': {
      // 4 points (top, bottom, left, right) + center diamond
      const top = getNode('top', ['north', 'up', 'v1', 'a', '1'], 6);
      const bottom = getNode('bottom', ['south', 'down', 'v2', 'b', '2'], 4);
      const left = getNode('left', ['west', 'v3', 'c', '3'], 5);
      const right = getNode('right', ['east', 'v4', 'd', '4'], 3);
      const center = getNode('center', ['centre', 'middle', 'mid', 'target', 'e', '5'], 30);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Diamond boundary -->
  <polygon points="110,24 190,100 110,176 30,100" fill="#f8fafc" stroke="#475569" stroke-width="2.5" />
  <line x1="110" y1="24" x2="110" y2="176" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,3" />
  <line x1="30" y1="100" x2="190" y2="100" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,3" />

  <!-- Top Circle -->
  <circle cx="110" cy="24" r="18" fill="${top.isMissing ? missingFill : normalFill}" stroke="${top.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="110" y="30" text-anchor="middle" font-size="${top.isMissing ? 18 : 14}" font-weight="700" fill="${top.isMissing ? missingText : normalText}">${top.text}</text>

  <!-- Bottom Circle -->
  <circle cx="110" cy="176" r="18" fill="${bottom.isMissing ? missingFill : normalFill}" stroke="${bottom.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="110" y="182" text-anchor="middle" font-size="${bottom.isMissing ? 18 : 14}" font-weight="700" fill="${bottom.isMissing ? missingText : normalText}">${bottom.text}</text>

  <!-- Left Circle -->
  <circle cx="30" cy="100" r="18" fill="${left.isMissing ? missingFill : normalFill}" stroke="${left.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="30" y="106" text-anchor="middle" font-size="${left.isMissing ? 18 : 14}" font-weight="700" fill="${left.isMissing ? missingText : normalText}">${left.text}</text>

  <!-- Right Circle -->
  <circle cx="190" cy="100" r="18" fill="${right.isMissing ? missingFill : normalFill}" stroke="${right.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="190" y="106" text-anchor="middle" font-size="${right.isMissing ? 18 : 14}" font-weight="700" fill="${right.isMissing ? missingText : normalText}">${right.text}</text>

  <!-- Center Node -->
  <rect x="88" y="78" width="44" height="44" rx="8" fill="${center.isMissing ? missingFill : '#fef2f2'}" stroke="${center.isMissing ? missingStroke : '#dc2626'}" stroke-width="2.5" />
  <text x="110" y="107" text-anchor="middle" font-size="${center.isMissing ? 22 : 16}" font-weight="800" fill="${center.isMissing ? missingText : '#991b1b'}">${center.text}</text>
</svg>`.trim();
    }

    case 'spider_star': {
      // Center hub with 4 spokes
      const center = getNode('center', ['centre', 'hub', 'middle', '5'], 24);
      const p1 = getNode('node_1', ['node1', 'n1', 'top_left', 'p1', '1'], 4);
      const p2 = getNode('node_2', ['node2', 'n2', 'top_right', 'p2', '2'], 8);
      const p3 = getNode('node_3', ['node3', 'n3', 'bottom_left', 'p3', '3'], 6);
      const p4 = getNode('node_4', ['node4', 'n4', 'bottom_right', 'p4', '4'], 12);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <line x1="110" y1="100" x2="50" y2="46" stroke="#475569" stroke-width="2.5" />
  <line x1="110" y1="100" x2="170" y2="46" stroke="#475569" stroke-width="2.5" />
  <line x1="110" y1="100" x2="50" y2="154" stroke="#475569" stroke-width="2.5" />
  <line x1="110" y1="100" x2="170" y2="154" stroke="#475569" stroke-width="2.5" />

  <circle cx="50" cy="46" r="20" fill="${p1.isMissing ? missingFill : normalFill}" stroke="${p1.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="50" y="52" text-anchor="middle" font-size="${p1.isMissing ? 20 : 15}" font-weight="700" fill="${p1.isMissing ? missingText : normalText}">${p1.text}</text>

  <circle cx="170" cy="46" r="20" fill="${p2.isMissing ? missingFill : normalFill}" stroke="${p2.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="170" y="52" text-anchor="middle" font-size="${p2.isMissing ? 20 : 15}" font-weight="700" fill="${p2.isMissing ? missingText : normalText}">${p2.text}</text>

  <circle cx="50" cy="154" r="20" fill="${p3.isMissing ? missingFill : normalFill}" stroke="${p3.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="50" y="160" text-anchor="middle" font-size="${p3.isMissing ? 20 : 15}" font-weight="700" fill="${p3.isMissing ? missingText : normalText}">${p3.text}</text>

  <circle cx="170" cy="154" r="20" fill="${p4.isMissing ? missingFill : normalFill}" stroke="${p4.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="170" y="160" text-anchor="middle" font-size="${p4.isMissing ? 20 : 15}" font-weight="700" fill="${p4.isMissing ? missingText : normalText}">${p4.text}</text>

  <!-- Center Hub -->
  <circle cx="110" cy="100" r="26" fill="${center.isMissing ? missingFill : '#eff6ff'}" stroke="${center.isMissing ? missingStroke : '#2563eb'}" stroke-width="2.5" />
  <text x="110" y="108" text-anchor="middle" font-size="${center.isMissing ? 24 : 17}" font-weight="800" fill="${center.isMissing ? missingText : '#1e40af'}">${center.text}</text>
</svg>`.trim();
    }

    case 'linear_triplet': {
      // 3 horizontal linked boxes/circles: [Left] --- [Center] --- [Right]
      const left = getNode('left', ['first', 'box_1', 'circle_1', 'l', '1'], 8);
      const center = getNode('center', ['middle', 'mid', 'box_2', 'circle_2', 'c', '2'], 24);
      const right = getNode('right', ['third', 'box_3', 'circle_3', 'r', '3'], 3);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Connecting Horizontal Rail -->
  <line x1="45" y1="100" x2="175" y2="100" stroke="#334155" stroke-width="4" stroke-linecap="round" />

  <!-- Left Circle -->
  <circle cx="45" cy="100" r="28" fill="${left.isMissing ? missingFill : normalFill}" stroke="${left.isMissing ? missingStroke : normalStroke}" stroke-width="2.5" />
  <text x="45" y="107" text-anchor="middle" font-size="${left.isMissing ? 22 : 16}" font-weight="700" fill="${left.isMissing ? missingText : normalText}">${left.text}</text>

  <!-- Center Solution Box -->
  <rect x="85" y="74" width="50" height="52" rx="10" fill="${center.isMissing ? missingFill : '#eff6ff'}" stroke="${center.isMissing ? missingStroke : '#1d4ed8'}" stroke-width="2.5" />
  <text x="110" y="106" text-anchor="middle" font-size="${center.isMissing ? 24 : 18}" font-weight="800" fill="${center.isMissing ? missingText : '#1e3a8a'}">${center.text}</text>

  <!-- Right Circle -->
  <circle cx="175" cy="100" r="28" fill="${right.isMissing ? missingFill : normalFill}" stroke="${right.isMissing ? missingStroke : normalStroke}" stroke-width="2.5" />
  <text x="175" y="107" text-anchor="middle" font-size="${right.isMissing ? 22 : 16}" font-weight="700" fill="${right.isMissing ? missingText : normalText}">${right.text}</text>
</svg>`.trim();
    }

    case 'square_corners_center': {
      // 4 corners of a square with a center hub
      const tl = getNode('top_left', ['topleft', 'top-left', 'tl', 'a', '1'], 4);
      const tr = getNode('top_right', ['topright', 'top-right', 'tr', 'b', '2'], 5);
      const bl = getNode('bottom_left', ['bottomleft', 'bottom-left', 'bl', 'c', '3'], 2);
      const br = getNode('bottom_right', ['bottomright', 'bottom-right', 'br', 'd', '4'], 3);
      const center = getNode('center', ['centre', 'middle', 'mid', 'hub', 'e', '5'], 14);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <!-- Square outline -->
  <rect x="42" y="32" width="136" height="136" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2.5" />
  <line x1="42" y1="32" x2="178" y2="168" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3,3" />
  <line x1="178" y1="32" x2="42" y2="168" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3,3" />

  <!-- Top-Left Circle -->
  <circle cx="42" cy="32" r="20" fill="${tl.isMissing ? missingFill : normalFill}" stroke="${tl.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="42" y="38" text-anchor="middle" font-size="${tl.isMissing ? 20 : 15}" font-weight="700" fill="${tl.isMissing ? missingText : normalText}">${tl.text}</text>

  <!-- Top-Right Circle -->
  <circle cx="178" cy="32" r="20" fill="${tr.isMissing ? missingFill : normalFill}" stroke="${tr.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="178" y="38" text-anchor="middle" font-size="${tr.isMissing ? 20 : 15}" font-weight="700" fill="${tr.isMissing ? missingText : normalText}">${tr.text}</text>

  <!-- Bottom-Left Circle -->
  <circle cx="42" cy="168" r="20" fill="${bl.isMissing ? missingFill : normalFill}" stroke="${bl.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="42" y="174" text-anchor="middle" font-size="${bl.isMissing ? 20 : 15}" font-weight="700" fill="${bl.isMissing ? missingText : normalText}">${bl.text}</text>

  <!-- Bottom-Right Circle -->
  <circle cx="178" cy="168" r="20" fill="${br.isMissing ? missingFill : normalFill}" stroke="${br.isMissing ? missingStroke : normalStroke}" stroke-width="2" />
  <text x="178" y="174" text-anchor="middle" font-size="${br.isMissing ? 20 : 15}" font-weight="700" fill="${br.isMissing ? missingText : normalText}">${br.text}</text>

  <!-- Center Circle -->
  <circle cx="110" cy="100" r="24" fill="${center.isMissing ? missingFill : '#eff6ff'}" stroke="${center.isMissing ? missingStroke : '#1d4ed8'}" stroke-width="2.5" />
  <text x="110" y="108" text-anchor="middle" font-size="${center.isMissing ? 24 : 17}" font-weight="800" fill="${center.isMissing ? missingText : '#1e3a8a'}">${center.text}</text>
</svg>`.trim();
    }

    default: {
      // Default clean fallback triangle with visible numbers
      const top = getNode('top', ['apex', 'v1', 'a', '1'], 6);
      const bLeft = getNode('bottom_left', ['bottomleft', 'left', 'v2', 'b', '2'], 4);
      const bRight = getNode('bottom_right', ['bottomright', 'right', 'v3', 'c', '3'], 8);
      const center = getNode('center', ['centre', 'middle', 'mid', 'target', 'd', '4'], 48);

      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${width}" height="${height}" style="background: #ffffff; font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;">
  <polygon points="110,36 42,162 178,162" fill="#f8fafc" stroke="#334155" stroke-width="2.5" />
  <circle cx="110" cy="36" r="20" fill="${top.isMissing ? missingFill : normalFill}" stroke="${top.isMissing ? missingStroke : normalStroke}" stroke-width="2"/>
  <text x="110" y="42" text-anchor="middle" font-size="${top.isMissing ? 20 : 15}" font-weight="700" fill="${top.isMissing ? missingText : normalText}">${top.text}</text>
  <circle cx="42" cy="162" r="20" fill="${bLeft.isMissing ? missingFill : normalFill}" stroke="${bLeft.isMissing ? missingStroke : normalStroke}" stroke-width="2"/>
  <text x="42" y="168" text-anchor="middle" font-size="${bLeft.isMissing ? 20 : 15}" font-weight="700" fill="${bLeft.isMissing ? missingText : normalText}">${bLeft.text}</text>
  <circle cx="178" cy="162" r="20" fill="${bRight.isMissing ? missingFill : normalFill}" stroke="${bRight.isMissing ? missingStroke : normalStroke}" stroke-width="2"/>
  <text x="178" y="168" text-anchor="middle" font-size="${bRight.isMissing ? 20 : 15}" font-weight="700" fill="${bRight.isMissing ? missingText : normalText}">${bRight.text}</text>
  <circle cx="110" cy="116" r="24" fill="${center.isMissing ? missingFill : '#eff6ff'}" stroke="${center.isMissing ? missingStroke : '#1d4ed8'}" stroke-width="2.5"/>
  <text x="110" y="123" text-anchor="middle" font-size="${center.isMissing ? 24 : 17}" font-weight="800" fill="${center.isMissing ? missingText : '#1e3a8a'}">${center.text}</text>
</svg>`.trim();
    }
  }
}
