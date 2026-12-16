// UTM builder widget. Browser-only: no imports, no CSS, no network. mount() is stringified by the parent, so every helper lives inside it.

export const title = 'UTM Builder That Removes Old Click IDs | Umair Q.';

export const description = 'Build a clean campaign link: tidy UTM source, medium, campaign, content and term, and drop old UTM tags and 17 ad click IDs before you share it.';

export const heading = 'UTM builder that removes old click IDs';

export const intro = 'Paste a page address, fill in the campaign fields and copy a tidy tracking link that carries no stale UTM tags or ad click IDs.';

export const body = `<h2>How the builder works</h2>
<p>It reads the address you paste and adds <code>https://</code> if the scheme is missing. It accepts only http and https addresses with a full domain.</p><p>It then removes every existing <code>utm_</code> parameter and 17 click and email IDs: <code>fbclid</code>, <code>gclid</code>, <code>gclsrc</code>, <code>dclid</code>, <code>gbraid</code>, <code>wbraid</code>, <code>msclkid</code>, <code>ttclid</code>, <code>twclid</code>, <code>li_fat_id</code>, <code>igshid</code>, <code>mc_cid</code>, <code>mc_eid</code>, <code>_hsenc</code>, <code>_hsmi</code>, <code>yclid</code> and <code>srsltid</code>. Other query parameters and any <code>#</code> fragment stay where they were.</p>
<p>Each value is normalised the same way: accents removed, lower case, spaces and symbols turned into single hyphens, and only letters, numbers, dots, underscores and hyphens kept. <code>Spring Launch 2026</code> becomes <code>spring-launch-2026</code>, so it groups with the same campaign typed a different way.</p>
<h2>What it does not do</h2>
<p>The builder works locally and leaves the destination unchecked. You need a source, medium and campaign. You can leave content and term blank.</p><p>When you prepare a link for a new campaign, remove any old click ID. When someone arrives on your site from an ad, keep their new click ID so you can match their enquiry to that click.</p><p>Agree on names with your team before you share a link. The builder treats <code>fb</code> and <code>facebook</code> as different sources.</p>
<h2>Worked example</h2>
<p><strong>Input address:</strong> <code>example.com/launch?gclid=abc123&amp;ref=nav&amp;utm_source=old#pricing</code></p>
<p><strong>Fields:</strong> source <code>LinkedIn</code>, medium <code>social</code>, campaign <code>Spring Launch 2026</code>, content <code>Carousel A</code>, term left empty.</p>
<p><strong>Result:</strong> <code>https://example.com/launch?ref=nav&amp;utm_source=linkedin&amp;utm_medium=social&amp;utm_campaign=spring-launch-2026&amp;utm_content=carousel-a#pricing</code></p>
<p>The old <code>gclid</code> and <code>utm_source</code> are gone, <code>ref=nav</code> and the <code>#pricing</code> fragment are kept, and the empty term adds nothing.</p>
<h2>Keep the tags after the click</h2>
<p>To see these tags next to each enquiry, the landing page has to keep them and pass them through the form. The guide on <a href="/articles/utm-gclid-form-tracking/">keeping UTM tags and GCLID through a form into your CRM</a> covers that step.</p>`;

export const markup = `<form class="widget-form" novalidate aria-describedby="utm-help">
  <p id="utm-help">Fields marked required must be filled. Values are tidied to lower-case, hyphenated text.</p>
  <label>Page address (required)
    <input name="url" type="url" inputmode="url" autocomplete="off" spellcheck="false" required value="example.com/launch?gclid=abc123&amp;ref=nav&amp;utm_source=old#pricing">
  </label>
  <label>Source, utm_source (required)
    <input name="source" type="text" autocomplete="off" spellcheck="false" required value="LinkedIn">
  </label>
  <label>Medium, utm_medium (required)
    <select name="medium" required>
      <option value="social" selected>social</option>
      <option value="paid-social">paid-social</option>
      <option value="email">email</option>
      <option value="referral">referral</option>
      <option value="cpc">cpc</option>
      <option value="display">display</option>
      <option value="qr">qr</option>
    </select>
  </label>
  <label>Campaign, utm_campaign (required)
    <input name="campaign" type="text" autocomplete="off" spellcheck="false" required value="Spring Launch 2026">
  </label>
  <label>Content, utm_content (optional)
    <input name="content" type="text" autocomplete="off" spellcheck="false" value="Carousel A">
  </label>
  <label>Term, utm_term (optional)
    <input name="term" type="text" autocomplete="off" spellcheck="false" value="">
  </label>
  <p>
    <button type="button" data-action="copy">Copy link</button>
    <button type="button" data-action="reset">Reset to sample</button>
  </p>
</form>
<div class="widget-result" aria-live="polite">
  <output name="link">https://example.com/launch?ref=nav&amp;utm_source=linkedin&amp;utm_medium=social&amp;utm_campaign=spring-launch-2026&amp;utm_content=carousel-a#pricing</output>
  <p data-role="note">Removed: gclid, utm_source.</p>
</div>`;

export function mount(root) {
  if (!root) return;
  const form = root.querySelector('.widget-form');
  const out = root.querySelector('.widget-result output');
  const note = root.querySelector('.widget-result [data-role="note"]');
  if (!form || !out || !note) return;

  const STRIP = new Set([
    'fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'ttclid', 'twclid',
    'li_fat_id', 'igshid', 'mc_cid', 'mc_eid', '_hsenc', '_hsmi', 'yclid', 'srsltid',
  ]);
  const FIELDS = ['url', 'source', 'medium', 'campaign', 'content', 'term'];
  const REQUIRED = { url: 'page address', source: 'source', medium: 'medium', campaign: 'campaign' };
  const el = {};
  for (const n of FIELDS) el[n] = form.elements.namedItem(n);
  const defaults = {};
  for (const n of FIELDS) defaults[n] = el[n] ? el[n].value : '';

  const slug = (s) =>
    String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
      .replace(/[^a-z0-9._-]+/g, '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, '');

  function parseUrl(raw) {
    const v = String(raw).trim();
    if (!v) return { error: 'Add a page address.' };
    const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v;
    let u;
    try { u = new URL(withScheme); } catch (e) { return { error: 'The page address is not a valid web address.' }; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { error: 'Use an http or https page address.' };
    if (!u.hostname.includes('.') && u.hostname !== 'localhost') return { error: 'Add the full domain, like example.com.' };
    return { url: u };
  }

  let current = '';

  function update() {
    const errors = [];
    const v = {};
    for (const n of FIELDS) v[n] = el[n] ? el[n].value : '';
    const parsed = parseUrl(v.url);
    if (!parsed.url) errors.push(parsed.error);
    const tags = [
      ['utm_source', slug(v.source)],
      ['utm_medium', slug(v.medium)],
      ['utm_campaign', slug(v.campaign)],
      ['utm_content', slug(v.content)],
      ['utm_term', slug(v.term)],
    ];
    const bad = { url: !parsed.url };
    ['source', 'medium', 'campaign'].forEach((n, i) => {
      if (!tags[i][1]) { bad[n] = true; errors.push('Add a ' + REQUIRED[n] + ' using letters or numbers.'); }
    });
    for (const n of FIELDS) if (el[n]) el[n].setAttribute('aria-invalid', bad[n] ? 'true' : 'false');

    if (errors.length) {
      current = '';
      out.textContent = 'No link yet.';
      note.textContent = errors.join(' ');
      return;
    }
    const u = parsed.url;
    const kept = new URLSearchParams();
    const removed = [];
    for (const [k, val] of u.searchParams) {
      const lk = k.toLowerCase();
      if (lk.startsWith('utm_') || STRIP.has(lk)) { if (!removed.includes(k)) removed.push(k); }
      else kept.append(k, val);
    }
    for (const [k, val] of tags) if (val) kept.append(k, val);
    const qs = kept.toString();
    current = u.origin + u.pathname + (qs ? '?' + qs : '') + u.hash;
    out.textContent = current;
    note.textContent = removed.length ? 'Removed: ' + removed.join(', ') + '.' : 'Nothing removed from the address.';
  }

  async function copy() {
    update();
    if (!current) return;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(current); ok = true; }
    } catch (e) { ok = false; }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = current;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e) { ok = false; }
    }
    note.textContent = ok ? 'Link copied.' : 'Copy failed. Select the link and copy it by hand.';
  }

  function reset() {
    for (const n of FIELDS) if (el[n]) el[n].value = defaults[n];
    update();
    note.textContent = 'Reset to the sample values. ' + note.textContent;
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('button[data-action]') : null;
    if (!b) return;
    if (b.dataset.action === 'copy') copy();
    else if (b.dataset.action === 'reset') reset();
  });
  update();
}
