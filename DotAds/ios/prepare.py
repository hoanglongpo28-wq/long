from pathlib import Path
from hashlib import sha256

root = Path(__file__).resolve().parents[1]
vendor = (root / 'dot-ads.user.js').read_bytes()
if sha256(vendor).hexdigest() != 'e2bcca11d6da78c60669395556f284f6fc868f66154fd43ebd4578f0b87395b6':
    raise ValueError("Recheck the Safari adaptation before changing the Dot Ads version")
s = vendor.decode('utf-8')


def replace_section(start, end, replacement=''):
    global s
    i = s.index(start)
    j = s.index(end, i + len(start))
    s = s[:i] + replacement + s[j:]


def replace_once(before, after):
    global s
    if s.count(before) != 1:
        raise ValueError(before)
    s = s.replace(before, after)


# Safari provides content-script storage directly. Keep settings private to
# the extension. Rendering hints only need a short-lived local cache.
license_text = (root / "LICENSE").read_text().strip()
replace_section('// ==UserScript==', '  const CONFIG = {', """// Dot Ads 3.0 · Safari edition · derived from traanbinh02/DOT-ADS
/*
""" + license_text + """
*/
(async function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol) || !(await globalThis.dotAdsVNPreferences.enabled())) return;
  const GM = globalThis.dotAdsVNPreferences.GM;
  const window = document.defaultView;
  if (!window || !/^(text\\/html|application\\/xhtml\\+xml)$/i.test(document.contentType)) return;
  const volatile = new Map();
  const localStorage = {
    getItem: k => volatile.get(k) ?? null,
    setItem: (k, v) => volatile.set(k, String(v)),
    removeItem: k => volatile.delete(k)
  };
""")
# Run only the DOM filter in Safari's isolated content world.
# Do not patch page scripts, make synthetic player clicks or load web fonts.
replace_once('    antiAdblock: true,', '    antiAdblock: false,')
replace_once('    playerAds: true,', '    playerAds: false,')
replace_section('  const FONT_FAMILY = ', '  const gmGetSync = ')
replace_once('    loadFont();', '')
replace_once('      await Promise.race([loadTitleFont(), new Promise(r => setTimeout(r, 1500))]);', '')
replace_section('  // Trong lúc đợi đọc cài đặt:', '  const [syncSet, syncGlb, syncSite, syncLearn, syncTrust]',
                """  const HINT_KEY = 'gdar_hint';
  const readHint = () => JSON.parse(localStorage.getItem(HINT_KEY) || '{}');
""")
replace_section('  holdAds.disconnect();', '  const cache = lsGet(CACHE_KEY)')
replace_once('  dropEarly();', '')
replace_section('  function pageShield(', '  function qcKeys()')
replace_section('  function qcSrcOf(', '  const invQ = new Set()')
replace_section('  function finishAdMedia(', '  const purgeAdSrc = root =>')
replace_section('      if (qcHit(su)) {', '      if (!adSrcBad(su)) return;')
replace_section('      if (PLAYER_ADS && t.matches', '      kill(t);')
replace_section("          if (PLAYER_ADS && an === 'class'", '          if (tg.nodeType === 1 && tg.matches(INV_SEL))')
replace_section('    if (PLAYER_ADS) {', '    invScan();')
replace_once("    qcTick();\n", "")
replace_once("  const publishRules = () => tryQ(() => document.documentElement.setAttribute(LNK_ATTR, JSON.stringify(lastRules)));",
             "  const publishRules = () => tryQ(() => document.documentElement.setAttribute(LNK_ATTR, '1'));")
(root / 'Safari/content.js').write_text(s, encoding='utf8')
