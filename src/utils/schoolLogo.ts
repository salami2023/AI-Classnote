/**
 * School Logo Utilities
 * Provides high-resolution academic school crests and custom logo management
 */

// Default high-resolution Beacon Hill Schools Crest SVG (Official Attachment)
export const DEFAULT_SCHOOL_CREST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <!-- Circular Arc Path for curved BEACON HILL SCHOOLS text -->
    <path id="beaconHillTextArc" d="M 46,250 A 204,204 0 0,1 454,250" fill="none" />
  </defs>

  <!-- Clean Background -->
  <circle cx="250" cy="250" r="248" fill="#FFFFFF" />

  <!-- Outer Crimson Red Circular Border -->
  <circle cx="250" cy="250" r="242" fill="none" stroke="#CC1E24" stroke-width="6.5" />

  <!-- School Name Curved on Top: BEACON HILL SCHOOLS -->
  <text fill="#1A2B5E" font-family="'Arial Black', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif" font-weight="900" font-size="39" letter-spacing="4">
    <textPath href="#beaconHillTextArc" startOffset="50%" text-anchor="middle">
      BEACON HILL SCHOOLS
    </textPath>
  </text>

  <!-- Laurel Wreath Framing the Center -->
  <g id="laurel-wreath">
    <!-- Left Branch Stem & Leaflets -->
    <path d="M 182,398 C 65,340 58,210 134,136" fill="none" stroke="#1B8738" stroke-width="4.5" stroke-linecap="round" />
    <ellipse cx="172.5" cy="402.5" rx="16.0" ry="6.5" transform="rotate(100.0 172.5 402.5)" fill="#1B8738" />
    <ellipse cx="187.5" cy="387.5" rx="14.0" ry="5.5" transform="rotate(55.0 187.5 387.5)" fill="#1B8738" />
    <ellipse cx="147.7" cy="386.8" rx="16.0" ry="6.5" transform="rotate(95.0 147.7 386.8)" fill="#1B8738" />
    <ellipse cx="162.3" cy="373.2" rx="14.0" ry="5.5" transform="rotate(50.0 162.3 373.2)" fill="#1B8738" />
    <ellipse cx="123.4" cy="362.6" rx="16.0" ry="6.5" transform="rotate(85.0 123.4 362.6)" fill="#1B8738" />
    <ellipse cx="136.6" cy="353.4" rx="14.0" ry="5.5" transform="rotate(40.0 136.6 353.4)" fill="#1B8738" />
    <ellipse cx="102.3" cy="337.7" rx="16.0" ry="6.5" transform="rotate(75.0 102.3 337.7)" fill="#1B8738" />
    <ellipse cx="113.7" cy="326.3" rx="14.0" ry="5.5" transform="rotate(30.0 113.7 326.3)" fill="#1B8738" />
    <ellipse cx="86.0" cy="308.9" rx="16.0" ry="6.5" transform="rotate(60.0 86.0 308.9)" fill="#1B8738" />
    <ellipse cx="94.0" cy="295.1" rx="14.0" ry="5.5" transform="rotate(15.0 94.0 295.1)" fill="#1B8738" />
    <ellipse cx="75.9" cy="277.7" rx="16.0" ry="6.5" transform="rotate(45.0 75.9 277.7)" fill="#1B8738" />
    <ellipse cx="80.1" cy="262.3" rx="14.0" ry="5.5" transform="rotate(0.0 80.1 262.3)" fill="#1B8738" />
    <ellipse cx="74.0" cy="244.0" rx="16.0" ry="6.5" transform="rotate(30.0 74.0 244.0)" fill="#1B8738" />
    <ellipse cx="74.0" cy="228.0" rx="14.0" ry="5.5" transform="rotate(-15.0 74.0 228.0)" fill="#1B8738" />
    <ellipse cx="80.5" cy="209.6" rx="16.0" ry="6.5" transform="rotate(12.0 80.5 209.6)" fill="#1B8738" />
    <ellipse cx="75.5" cy="194.4" rx="14.0" ry="5.5" transform="rotate(-33.0 75.5 194.4)" fill="#1B8738" />
    <ellipse cx="92.6" cy="178.6" rx="16.0" ry="6.5" transform="rotate(-5.0 92.6 178.6)" fill="#1B8738" />
    <ellipse cx="83.4" cy="165.4" rx="14.0" ry="5.5" transform="rotate(-50.0 83.4 165.4)" fill="#1B8738" />
    <ellipse cx="110.1" cy="153.1" rx="16.0" ry="6.5" transform="rotate(-20.0 110.1 153.1)" fill="#1B8738" />
    <ellipse cx="97.9" cy="142.9" rx="14.0" ry="5.5" transform="rotate(-65.0 97.9 142.9)" fill="#1B8738" />
    <ellipse cx="132.3" cy="135.4" rx="16.0" ry="6.5" transform="rotate(-35.0 132.3 135.4)" fill="#1B8738" />
    <ellipse cx="117.7" cy="128.6" rx="14.0" ry="5.5" transform="rotate(-80.0 117.7 128.6)" fill="#1B8738" />

    <!-- Right Branch Stem & Leaflets (Symmetrical Mirror) -->
    <path d="M 318,398 C 435,340 442,210 366,136" fill="none" stroke="#1B8738" stroke-width="4.5" stroke-linecap="round" />
    <ellipse cx="327.5" cy="402.5" rx="16.0" ry="6.5" transform="rotate(-100.0 327.5 402.5)" fill="#1B8738" />
    <ellipse cx="312.5" cy="387.5" rx="14.0" ry="5.5" transform="rotate(-55.0 312.5 387.5)" fill="#1B8738" />
    <ellipse cx="352.3" cy="386.8" rx="16.0" ry="6.5" transform="rotate(-95.0 352.3 386.8)" fill="#1B8738" />
    <ellipse cx="337.7" cy="373.2" rx="14.0" ry="5.5" transform="rotate(-50.0 337.7 373.2)" fill="#1B8738" />
    <ellipse cx="376.6" cy="362.6" rx="16.0" ry="6.5" transform="rotate(-85.0 376.6 362.6)" fill="#1B8738" />
    <ellipse cx="363.4" cy="353.4" rx="14.0" ry="5.5" transform="rotate(-40.0 363.4 353.4)" fill="#1B8738" />
    <ellipse cx="397.7" cy="337.7" rx="16.0" ry="6.5" transform="rotate(-75.0 397.7 337.7)" fill="#1B8738" />
    <ellipse cx="386.3" cy="326.3" rx="14.0" ry="5.5" transform="rotate(-30.0 386.3 326.3)" fill="#1B8738" />
    <ellipse cx="414.0" cy="308.9" rx="16.0" ry="6.5" transform="rotate(-60.0 414.0 308.9)" fill="#1B8738" />
    <ellipse cx="406.0" cy="295.1" rx="14.0" ry="5.5" transform="rotate(-15.0 406.0 295.1)" fill="#1B8738" />
    <ellipse cx="424.1" cy="277.7" rx="16.0" ry="6.5" transform="rotate(-45.0 424.1 277.7)" fill="#1B8738" />
    <ellipse cx="419.9" cy="262.3" rx="14.0" ry="5.5" transform="rotate(0.0 419.9 262.3)" fill="#1B8738" />
    <ellipse cx="426.0" cy="244.0" rx="16.0" ry="6.5" transform="rotate(-30.0 426.0 244.0)" fill="#1B8738" />
    <ellipse cx="426.0" cy="228.0" rx="14.0" ry="5.5" transform="rotate(15.0 426.0 228.0)" fill="#1B8738" />
    <ellipse cx="419.5" cy="209.6" rx="16.0" ry="6.5" transform="rotate(-12.0 419.5 209.6)" fill="#1B8738" />
    <ellipse cx="424.5" cy="194.4" rx="14.0" ry="5.5" transform="rotate(33.0 424.5 194.4)" fill="#1B8738" />
    <ellipse cx="407.4" cy="178.6" rx="16.0" ry="6.5" transform="rotate(5.0 407.4 178.6)" fill="#1B8738" />
    <ellipse cx="416.6" cy="165.4" rx="14.0" ry="5.5" transform="rotate(50.0 416.6 165.4)" fill="#1B8738" />
    <ellipse cx="389.9" cy="153.1" rx="16.0" ry="6.5" transform="rotate(20.0 389.9 153.1)" fill="#1B8738" />
    <ellipse cx="402.1" cy="142.9" rx="14.0" ry="5.5" transform="rotate(65.0 402.1 142.9)" fill="#1B8738" />
    <ellipse cx="367.7" cy="135.4" rx="16.0" ry="6.5" transform="rotate(35.0 367.7 135.4)" fill="#1B8738" />
    <ellipse cx="382.3" cy="128.6" rx="14.0" ry="5.5" transform="rotate(80.0 382.3 128.6)" fill="#1B8738" />
  </g>

  <!-- Central Academic Tower / Lighthouse Motif -->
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

export const DEFAULT_CREST_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  DEFAULT_SCHOOL_CREST_SVG
)}`;

// Convert an SVG string or data URL to a high-res PNG Data URL in browser for docx embedding
export async function svgToPngDataUrl(svgOrDataUrl: string, width = 200, height = 200): Promise<string> {
  // If already a PNG data URL, return immediately
  if (svgOrDataUrl && typeof svgOrDataUrl === 'string' && svgOrDataUrl.startsWith('data:image/png')) {
    return svgOrDataUrl;
  }

  return new Promise((resolve) => {
    try {
      let rawSvg = svgOrDataUrl || DEFAULT_SCHOOL_CREST_SVG;

      // If it's a data URL, decode it to raw SVG
      if (rawSvg.startsWith('data:image/svg+xml;utf8,')) {
        try {
          rawSvg = decodeURIComponent(rawSvg.replace(/^data:image\/svg\+xml;utf8,/, ''));
        } catch {
          rawSvg = DEFAULT_SCHOOL_CREST_SVG;
        }
      } else if (rawSvg.startsWith('data:image/svg+xml;base64,')) {
        try {
          rawSvg = atob(rawSvg.replace(/^data:image\/svg\+xml;base64,/, ''));
        } catch {
          rawSvg = DEFAULT_SCHOOL_CREST_SVG;
        }
      }

      // Ensure xmlns
      if (!rawSvg.includes('xmlns=')) {
        rawSvg = rawSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';

      // Fallback generator in case of any rasterization failure
      const generateCrestFallback = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.beginPath();
            ctx.arc(width / 2, height / 2, width / 2 - 4, 0, Math.PI * 2);
            ctx.fillStyle = '#f8fafc';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#CC1E24';
            ctx.stroke();
            ctx.fillStyle = '#1A2B5E';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('BEACON HILL', width / 2, height / 2 - 4);
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('SCHOOLS', width / 2, height / 2 + 12);
            return canvas.toDataURL('image/png');
          }
        } catch {}
        return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      };

      const timer = setTimeout(() => {
        resolve(generateCrestFallback());
      }, 1000);

      img.onload = () => {
        clearTimeout(timer);
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const pngData = canvas.toDataURL('image/png');
            resolve(pngData);
          } else {
            resolve(generateCrestFallback());
          }
        } catch {
          resolve(generateCrestFallback());
        }
      };

      img.onerror = () => {
        clearTimeout(timer);
        resolve(generateCrestFallback());
      };

      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvg)}`;
    } catch {
      resolve('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
    }
  });
}
