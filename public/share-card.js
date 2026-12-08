/* BJ Beyond share cards — one reusable module for the Phoenix Simulator,
 * the AI Test (via its own drawCard) and the Phoenix Soulfire Test.
 *
 * Privacy, by design:
 * - No server, no database, no analytics, no tracking, no cookies.
 * - Nothing is sent anywhere. The card is painted on a <canvas> in the
 *   visitor's own browser from their own score.
 * - Sharing is opt-in only: the visitor taps a button and chooses where
 *   the link goes. Nothing is posted automatically.
 * - Share links carry only the score (and the test name): never the
 *   visitor's post text, answers, or notes. The copy link is the tool
 *   URL with the score in the query string, e.g. ?s=42.
 * - Scores live only in the page session. Nothing is stored.
 *
 * Usage (static HTML tools):
 *   <script src="/share-card.js"></script>
 *   BJShareCard.mountShareSection(document.getElementById('shareSection'), {
 *     testName: 'Phoenix Simulator',
 *     score: 84, max: 100, grade: 'STRONG',
 *     toolUrl: 'https://bjbeyond.it/phoenix-simulator/?s=84',
 *     fileName: 'phoenix-simulator-84.png'
 *   });
 *
 * The module also works under Node (require) for tests: drawing works
 * against any canvas-like object, and the DOM helpers no-op safely
 * when there is no document.
 */
(function (root) {
  'use strict';

  var W = 1080;
  var H = 1350;

  var BG = '#07080d';
  var PANEL = '#0e1018';
  var TEXT = '#e8eaf2';
  var MUTED = '#7a7f96';
  var FAINT = '#4a4f66';
  var CYAN = '#00d4ff';
  var VIOLET = '#9b8ff7';
  var GREEN = '#22d3a0';

  var PRIVACY_LINE = 'Your post never leaves your browser.';

  function isInt(n) {
    return typeof n === 'number' && isFinite(n) && Math.floor(n) === n;
  }

  function validScore(score, max) {
    return isInt(score) && isInt(max) && max > 0 && score >= 0 && score <= max;
  }

  function validOpts(opts) {
    return (
      opts &&
      typeof opts.testName === 'string' &&
      opts.testName.length > 0 &&
      typeof opts.toolUrl === 'string' &&
      opts.toolUrl.length > 0 &&
      validScore(opts.score, opts.max)
    );
  }

  function wrapText(ctx, text, maxWidth) {
    var words = String(text).split(/\s+/);
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function gradeColor(grade) {
    if (grade === 'EXCELLENT' || grade === 'READY') return GREEN;
    if (grade === 'STRONG' || grade === 'MOSTLY READY') return CYAN;
    if (grade === 'MODERATE' || grade === 'NOT YET') return '#f5a623';
    return '#ff5f57';
  }

  /* Paint the share card onto a canvas. Returns true on success.
   * opts: { testName, score, max, grade, url } — url is the short
   * display URL printed at the bottom, e.g. 'bjbeyond.it/phoenix-simulator/'.
   * Nothing is drawn from user text: only the score, the test name,
   * the grade and the tool URL.
   */
  function drawShareCard(canvas, opts) {
    if (!canvas || !validScore(opts.score, opts.max)) return false;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return false;

    canvas.width = W;
    canvas.height = H;

    var family = "'Syne', system-ui, sans-serif";
    var font = function (weight, size) {
      return weight + ' ' + size + 'px ' + family;
    };
    var left = 90;
    var inner = W - left * 2;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    var glow = ctx.createRadialGradient(W * 0.8, H * 0.16, 20, W * 0.8, H * 0.16, 780);
    glow.addColorStop(0, 'rgba(0,212,255,0.16)');
    glow.addColorStop(0.55, 'rgba(155,143,247,0.07)');
    glow.addColorStop(1, 'rgba(155,143,247,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(232,234,242,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, W - 80, H - 80);

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    ctx.fillStyle = CYAN;
    ctx.font = font(400, 30);
    ctx.fillText('BJ BEYOND', left, 150);

    ctx.fillStyle = TEXT;
    ctx.font = font(600, 66);
    var y = 270;
    var titleLines = wrapText(ctx, opts.testName, inner);
    for (var t = 0; t < titleLines.length; t++) {
      ctx.fillText(titleLines[t], left, y);
      y += 78;
    }

    ctx.fillStyle = MUTED;
    ctx.font = font(400, 28);
    ctx.fillText('MY RESULT', left, 540);

    ctx.fillStyle = TEXT;
    ctx.font = font(700, 340);
    var num = String(opts.score);
    ctx.fillText(num, left - 6, 810);

    var numWidth = ctx.measureText(num).width;
    ctx.fillStyle = MUTED;
    ctx.font = font(300, 72);
    ctx.fillText('/ ' + opts.max, left + numWidth + 14, 810);

    ctx.fillStyle = 'rgba(232,234,242,0.14)';
    ctx.fillRect(left, 850, inner, 8);
    ctx.fillStyle = gradeColor(opts.grade || '');
    ctx.fillRect(left, 850, Math.max(8, (inner * opts.score) / opts.max), 8);

    if (opts.grade) {
      ctx.fillStyle = gradeColor(opts.grade);
      ctx.font = font(600, 84);
      ctx.fillText(opts.grade, left, 990);
    }

    ctx.fillStyle = MUTED;
    ctx.font = font(300, 27);
    ctx.fillText(PRIVACY_LINE, left, 1230);

    ctx.fillStyle = CYAN;
    ctx.font = font(400, 36);
    ctx.fillText(opts.url || 'bjbeyond.it', left, 1290);

    return true;
  }

  /* The one line of share text. Only the score, the grade and the
   * test name — never the visitor's post, answers or notes.
   */
  function shareText(opts) {
    var label = opts.grade ? ' (' + opts.grade + ')' : '';
    return (
      'I scored ' +
      opts.score +
      '/' +
      opts.max +
      label +
      ' on the ' +
      opts.testName +
      ' — bjbeyond.it'
    );
  }

  /* Builds the three share destinations. Returns null for an
   * invalid score so a bad value can never leak into a URL.
   * opts: { testName, score, max, grade, toolUrl } where toolUrl is
   * the tool URL already carrying ?s=<score> and nothing else.
   */
  function buildShareLinks(opts) {
    if (!validOpts(opts)) return null;
    var text = shareText(opts);
    return {
      x:
        'https://x.com/intent/post?text=' +
        encodeURIComponent(text) +
        '&url=' +
        encodeURIComponent(opts.toolUrl),
      whatsapp:
        'https://wa.me/?text=' + encodeURIComponent(text + ' ' + opts.toolUrl),
      copyLink: opts.toolUrl,
      text: text,
    };
  }

  /* Reads a shared score back from a URL query string, e.g. '?s=42'.
   * Returns the number, or null when absent, malformed or out of range.
   * The profile/grade is always re-derived from the score, never trusted
   * from the URL.
   */
  function parseSharedScore(search, max) {
    try {
      var params = new URLSearchParams(search || '');
      var raw = params.get('s');
      if (raw === null || !/^\d{1,3}$/.test(raw)) return null;
      var n = Number(raw);
      if (!validScore(n, max)) return null;
      return n;
    } catch (e) {
      return null;
    }
  }

  /* Copies text to the clipboard, with a fallback for browsers
   * without the async clipboard API. Returns a Promise<boolean>.
   */
  function copyText(text) {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      navigator.clipboard.writeText
    ) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return copyTextFallback(text);
        },
      );
    }
    return Promise.resolve(copyTextFallback(text));
  }

  function copyTextFallback(text) {
    try {
      if (typeof document === 'undefined') return false;
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  /* Downloads the painted canvas as a PNG file, entirely in the
   * browser. Returns false when there is no canvas or no document.
   */
  function downloadCard(canvas, filename, done) {
    if (!canvas || !canvas.toBlob || typeof document === 'undefined') return false;
    canvas.toBlob(function (blob) {
      if (!blob) {
        if (done) done(false);
        return;
      }
      var href = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = href;
      a.download = filename || 'bjbeyond-result.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(href);
      }, 1000);
      if (done) done(true);
    }, 'image/png');
    return true;
  }

  function el(tag, style, text) {
    var node = document.createElement(tag);
    if (style) node.setAttribute('style', style);
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* Renders the whole "Share your result" section into `container`:
   * a canvas preview of the card plus Download / X / WhatsApp /
   * Copy-link buttons and the privacy line. Everything is built
   * with DOM APIs and textContent — no user text is ever injected.
   * Returns false when the score is invalid or there is no document.
   */
  function mountShareSection(container, opts) {
    if (!container || typeof document === 'undefined') return false;
    var links = buildShareLinks(opts);
    if (!links) return false;

    while (container.firstChild) container.removeChild(container.firstChild);

    var section = el(
      'div',
      'background:#0e1018;border:1px solid #1e2130;border-radius:18px;padding:20px;margin-top:14px',
    );

    var title = el(
      'h3',
      'font-size:15px;font-weight:700;letter-spacing:-.01em;color:#e8eaf2;margin:0 0 6px',
      'Share your result',
    );
    section.appendChild(title);

    var privacy = el(
      'p',
      'font-size:12px;color:#7a7f96;margin:0 0 16px',
      PRIVACY_LINE +
        ' The card is drawn on your device; sharing only happens if you tap a button.',
    );
    section.appendChild(privacy);

    var canvas = document.createElement('canvas');
    canvas.setAttribute(
      'style',
      'display:block;width:100%;max-width:420px;height:auto;border:1px solid #1e2130;border-radius:12px',
    );
    canvas.setAttribute('role', 'img');
    canvas.setAttribute(
      'aria-label',
      'Share card: ' + opts.score + ' out of ' + opts.max + ' on the ' + opts.testName,
    );
    section.appendChild(canvas);

    var displayUrl = opts.toolUrl
      .replace(/^https?:\/\//, '')
      .replace(/\?s=\d+$/, '/');
    drawShareCard(canvas, {
      testName: opts.testName,
      score: opts.score,
      max: opts.max,
      grade: opts.grade,
      url: displayUrl,
    });

    var row = el('div', 'display:flex;flex-wrap:wrap;gap:8px;margin-top:16px');
    section.appendChild(row);

    var btnBase =
      'display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;border:1px solid #1e2130;background:transparent;color:#e8eaf2;font-family:inherit';
    var btnPrimary =
      'display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;border:none;background:linear-gradient(135deg,#00d4ff,#9b8ff7);color:#07080d;font-family:inherit';

    var downloadBtn = el('button', btnPrimary, 'Download card (PNG)');
    downloadBtn.setAttribute('type', 'button');
    downloadBtn.addEventListener('click', function () {
      downloadCard(canvas, opts.fileName || 'bjbeyond-result.png', function (ok) {
        status.textContent = ok
          ? 'Card downloaded.'
          : 'Download did not start in this browser.';
      });
    });
    row.appendChild(downloadBtn);

    var xLink = el('a', btnBase, 'Share on X');
    xLink.setAttribute('href', links.x);
    xLink.setAttribute('target', '_blank');
    xLink.setAttribute('rel', 'noopener noreferrer');
    row.appendChild(xLink);

    var waLink = el('a', btnBase, 'Share on WhatsApp');
    waLink.setAttribute('href', links.whatsapp);
    waLink.setAttribute('target', '_blank');
    waLink.setAttribute('rel', 'noopener noreferrer');
    row.appendChild(waLink);

    var copyBtn = el('button', btnBase, 'Copy link');
    copyBtn.setAttribute('type', 'button');
    copyBtn.addEventListener('click', function () {
      copyText(links.copyLink).then(function (ok) {
        status.textContent = ok ? 'Link copied.' : 'Copy failed — long-press the link below.';
      });
    });
    row.appendChild(copyBtn);

    var linkLine = el(
      'p',
      'font-size:12px;color:#4a4f66;margin:12px 0 0;word-break:break-all',
      links.copyLink,
    );
    section.appendChild(linkLine);

    var status = el(
      'p',
      'font-size:12px;color:#7a7f96;margin:8px 0 0',
      '',
    );
    status.setAttribute('aria-live', 'polite');
    section.appendChild(status);

    container.appendChild(section);
    return true;
  }

  var api = {
    W: W,
    H: H,
    PRIVACY_LINE: PRIVACY_LINE,
    validScore: validScore,
    drawShareCard: drawShareCard,
    shareText: shareText,
    buildShareLinks: buildShareLinks,
    parseSharedScore: parseSharedScore,
    copyText: copyText,
    downloadCard: downloadCard,
    mountShareSection: mountShareSection,
  };

  root.BJShareCard = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
