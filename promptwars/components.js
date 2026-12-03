/**
 * CareerOS Visual Components & Safe Rendering Helpers
 */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMarkdown(mdText) {
    const safe = escapeHtml(mdText || '');
    const lines = safe.split('\n');
    let html = '';
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) {
        html += '</ul>';
        inUl = false;
      }
      if (inOl) {
        html += '</ol>';
        inOl = false;
      }
    };

    const formatInline = (text) =>
      text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code style="font-family:var(--font-mono);font-size:12px;background:var(--bg-subtle);padding:1px 5px;border-radius:4px;">$1</code>');

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) {
        closeLists();
        return;
      }
      if (line.startsWith('### ')) {
        closeLists();
        html += `<h3>${formatInline(line.slice(4))}</h3>`;
      } else if (line.startsWith('&gt; ')) {
        closeLists();
        html += `<blockquote style="margin:6px 0;padding:8px 12px;border-left:3px solid var(--accent);background:var(--accent-soft);border-radius:6px;">${formatInline(line.slice(5))}</blockquote>`;
      } else if (line.startsWith('- ')) {
        if (inOl) {
          html += '</ol>';
          inOl = false;
        }
        if (!inUl) {
          html += '<ul>';
          inUl = true;
        }
        html += `<li>${formatInline(line.slice(2))}</li>`;
      } else if (/^\d+\.\s+/.test(line)) {
        if (inUl) {
          html += '</ul>';
          inUl = false;
        }
        if (!inOl) {
          html += '<ol>';
          inOl = true;
        }
        html += `<li>${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`;
      } else {
        closeLists();
        html += `<p>${formatInline(line)}</p>`;
      }
    });

    closeLists();
    return html;
  }

  function renderClarityRing(score, size = 108) {
    const clamped = Math.max(0, Math.min(100, Number(score || 0)));
    const r = (size - 16) / 2;
    const c = 2 * Math.PI * r;
    const offset = c - (clamped / 100) * c;

    return `
      <div style="position:relative;width:${size}px;height:${size}px;flex-shrink:0;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="Clarity Score ${clamped}">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="9"></circle>
          <circle
            cx="${size / 2}"
            cy="${size / 2}"
            r="${r}"
            fill="none"
            stroke="#34d399"
            stroke-width="9"
            stroke-linecap="round"
            stroke-dasharray="${c.toFixed(2)}"
            stroke-dashoffset="${offset.toFixed(2)}"
            transform="rotate(-90 ${size / 2} ${size / 2})"
          ></circle>
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;">
          <span style="font-size:24px;font-weight:800;line-height:1;">${clamped}</span>
          <span style="font-size:10px;opacity:0.85;text-transform:uppercase;letter-spacing:0.06em;">Clarity</span>
        </div>
      </div>
    `;
  }

  function renderTraitRadarSvg(userTraits, targetTraits, targetLabel) {
    const keys = [
      { id: 'analytical', label: 'Analytical' },
      { id: 'creative', label: 'Creative' },
      { id: 'systems', label: 'Systems' },
      { id: 'people', label: 'People' },
      { id: 'research', label: 'Research' },
      { id: 'shipping', label: 'Shipping' }
    ];
    const cx = 150;
    const cy = 132;
    const maxR = 88;
    const n = keys.length;

    const pointAt = (idx, pct) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      const rad = (Math.max(10, Math.min(100, pct)) / 100) * maxR;
      return [cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad];
    };

    const ringPolygons = [25, 50, 75, 100]
      .map((pct) => {
        const pts = keys.map((_, i) => pointAt(i, pct).map((v) => v.toFixed(1)).join(',')).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1"></polygon>`;
      })
      .join('');

    const axes = keys
      .map((k, i) => {
        const [x2, y2] = pointAt(i, 100);
        const [lx, ly] = pointAt(i, 122);
        return `
          <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--border)" stroke-width="1"></line>
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="var(--ink-muted)" font-size="11" font-weight="600">${k.label}</text>
        `;
      })
      .join('');

    const userPts = keys.map((k, i) => pointAt(i, userTraits?.[k.id] ?? 50).map((v) => v.toFixed(1)).join(',')).join(' ');
    const targetPts = targetTraits
      ? keys.map((k, i) => pointAt(i, targetTraits[k.id] ?? 50).map((v) => v.toFixed(1)).join(',')).join(' ')
      : '';

    return `
      <div>
        <svg viewBox="0 0 300 264" style="width:100%;max-width:320px;display:block;margin:0 auto;" role="img" aria-label="Career trait alignment chart">
          ${ringPolygons}
          ${axes}
          ${targetPts ? `<polygon points="${targetPts}" fill="rgba(14, 165, 233, 0.14)" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="4 3"></polygon>` : ''}
          <polygon points="${userPts}" fill="rgba(79, 70, 229, 0.22)" stroke="var(--accent)" stroke-width="2.5"></polygon>
        </svg>
        <div style="display:flex;justify-content:center;gap:16px;font-size:12px;color:var(--ink-soft);margin-top:4px;">
          <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--accent);margin-right:5px;"></span>You</span>
          ${targetLabel ? `<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#0ea5e9;margin-right:5px;"></span>${escapeHtml(targetLabel)}</span>` : ''}
        </div>
      </div>
    `;
  }

  function skillName(skillId) {
    return global.CareerOSEngine.getSkillMeta(skillId).name;
  }

  function safeUrl(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
    return '';
  }

  global.CareerOSUI = {
    escapeHtml,
    renderMarkdown,
    renderClarityRing,
    renderTraitRadarSvg,
    skillName,
    safeUrl
  };
})(window);
