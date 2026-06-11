/* 逆説NIGHT LP — Japanese phrase-aware line breaking (mobile readability)
   Uses BudouX to insert zero-width break opportunities at natural 文節
   boundaries, combined with word-break:keep-all so lines never split a
   word/phrase mid-way (e.g. イベ/ント, ばか/り). Falls back silently if
   the library is unavailable. Loaded as an ES module. */
import { loadDefaultJapaneseParser } from 'https://cdn.jsdelivr.net/npm/budoux/+esm';

// Block-level text elements that wrap on mobile. Each entry is a leaf
// text block — none is an ancestor of another, so no double-processing.
var SELECTORS = [
  '.hero__sub', '.hero__detail .dval', '.hero__eventname',
  '.section-title', '.lead', '.program-date',
  '.checklist li', '.empathy-close',
  '.stat-hero__note', '.stat-card .l', '.stat-tagline',
  '.concept', '.feature__title', '.feature__body',
  '.table-setup', '.rotation-note', '.agenda__story p', '.choice .desc', '.agenda-tagline',
  '.kpi-list li', '.guarantee__head', '.guarantee__body',
  '.incl-list li', '.price-limit .pay',
  '.member__role', '.member__bio', '.venue__desc',
  '.faq summary', '.faq__a', '.faq-close',
  '.closing-head', '.closing-sub', '.cta-choice__d', '.flow__body > span',
  '.footer__info', '.form-card .form-note', '.form-fallback', '.field label',
  '.guarantee', '.btn-note'
];

var ZWSP = '\u200B';

function processBlock(parser, block) {
  block.style.wordBreak = 'keep-all';
  block.style.overflowWrap = 'anywhere';
  block.style.lineBreak = 'strict';
  var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
  var nodes = [];
  var node;
  while ((node = walker.nextNode())) nodes.push(node);
  nodes.forEach(function (n) {
    var t = n.nodeValue;
    if (!t || !/[^\s\u3000]/.test(t)) return;       // skip empty / whitespace
    if (t.indexOf(ZWSP) !== -1) return;             // already processed
    var segs;
    try { segs = parser.parse(t); } catch (e) { return; }
    var s = (segs && segs.length > 1) ? segs.join(ZWSP) : t;
    // Allow a break BEFORE an opening bracket (never after — that strands
    // the bracket at a line end). Fixes "@面白ベース(富山…" style addresses
    // that BudouX keeps as one chunk.
    s = s.replace(/([^\u200B\s（(])([（(])/g, '$1' + ZWSP + '$2');
    if (s === t) return;
    n.nodeValue = s;
  });
}

function run() {
  var parser;
  try { parser = loadDefaultJapaneseParser(); } catch (e) { return; }
  if (!parser || !parser.parse) return;
  var blocks = document.querySelectorAll(SELECTORS.join(','));
  blocks.forEach(function (b) {
    try { processBlock(parser, b); } catch (e) {}
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', run);
} else {
  run();
}
