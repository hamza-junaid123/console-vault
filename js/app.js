/* ============================================================
   Console Vault — app controller (routing + views)
   ============================================================ */

(function () {
  const app = document.getElementById('app');
  let activeViewer = null;               // current 3D viewer handle
  const compareState = { selected: [] }; // console ids chosen for comparison

  /* ---------------- utilities ---------------- */
  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, m => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
    ));
  }
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function brandVar(brand) { return BRAND_COLORS[brand] || '#7c5cff'; }

  function disposeViewer() {
    if (activeViewer) { activeViewer.dispose(); activeViewer = null; }
  }

  function setActiveNav(route) {
    document.querySelectorAll('.mainnav a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-route') === route);
    });
  }

  /* ============================================================
     LIBRARY VIEW
     ============================================================ */
  const libFilters = { q: '', brand: 'all', gen: 'all', media: 'all' };

  function mediaKind(c) {
    const f = c.media.format.toLowerCase();
    if (f.includes('cartridge') || f.includes('game card')) return 'cartridge';
    if (f.includes('digital') && !c.media.discDrive) return 'cartridge';
    return 'disc';
  }

  function renderLibrary() {
    disposeViewer();
    setActiveNav('library');

    const brands = ['all', ...Array.from(new Set(CONSOLES.map(c => c.brand)))];
    const gens = ['all', ...Object.keys(GENERATIONS).sort((a, b) => b - a)];

    const view = el(`
      <section>
        <div class="page-head">
          <h1>Console Library</h1>
          <p>${CONSOLES.length} consoles across four generations — click any card for full specs and a 3D model.</p>
        </div>
        <div class="toolbar">
          <div class="search-wrap">
            <input id="search" type="search" placeholder="Search consoles, CPUs, GPUs…" value="${esc(libFilters.q)}" />
          </div>
          <div class="filter-group">
            <label for="f-brand">Brand</label>
            <select id="f-brand">${brands.map(b => `<option value="${b}" ${libFilters.brand === b ? 'selected' : ''}>${b === 'all' ? 'All' : b}</option>`).join('')}</select>
          </div>
          <div class="filter-group">
            <label for="f-gen">Gen</label>
            <select id="f-gen">${gens.map(g => `<option value="${g}" ${libFilters.gen === g ? 'selected' : ''}>${g === 'all' ? 'All' : GENERATIONS[g]}</option>`).join('')}</select>
          </div>
          <div class="filter-group">
            <label for="f-media">Media</label>
            <select id="f-media">
              <option value="all" ${libFilters.media === 'all' ? 'selected' : ''}>All</option>
              <option value="disc" ${libFilters.media === 'disc' ? 'selected' : ''}>Disc</option>
              <option value="cartridge" ${libFilters.media === 'cartridge' ? 'selected' : ''}>Cartridge / Card</option>
            </select>
          </div>
          <span class="result-count" id="result-count"></span>
        </div>
        <div id="lib-results"></div>
      </section>
    `);
    app.innerHTML = '';
    app.appendChild(view);

    const search = view.querySelector('#search');
    search.addEventListener('input', () => { libFilters.q = search.value; paintResults(); });
    view.querySelector('#f-brand').addEventListener('change', e => { libFilters.brand = e.target.value; paintResults(); });
    view.querySelector('#f-gen').addEventListener('change', e => { libFilters.gen = e.target.value; paintResults(); });
    view.querySelector('#f-media').addEventListener('change', e => { libFilters.media = e.target.value; paintResults(); });

    paintResults();
  }

  function filterConsoles() {
    const q = libFilters.q.trim().toLowerCase();
    return CONSOLES.filter(c => {
      if (libFilters.brand !== 'all' && c.brand !== libFilters.brand) return false;
      if (libFilters.gen !== 'all' && String(c.generation) !== libFilters.gen) return false;
      if (libFilters.media !== 'all' && mediaKind(c) !== libFilters.media) return false;
      if (q) {
        const hay = [c.name, c.brand, c.cpu.model, c.gpu.model, c.ram.type, c.media.format].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function paintResults() {
    const results = filterConsoles();
    const wrap = document.getElementById('lib-results');
    document.getElementById('result-count').textContent =
      `${results.length} of ${CONSOLES.length} shown`;

    if (results.length === 0) {
      wrap.innerHTML = '';
      wrap.appendChild(el('<div class="empty">No consoles match your filters. Try clearing the search or media filter.</div>'));
      return;
    }

    // group by generation, descending
    const byGen = {};
    results.forEach(c => { (byGen[c.generation] = byGen[c.generation] || []).push(c); });
    const genKeys = Object.keys(byGen).sort((a, b) => b - a);

    wrap.innerHTML = '';
    genKeys.forEach(gen => {
      const group = el(`
        <div class="gen-group">
          <h3 class="gen-title">${GENERATIONS[gen] || ('Gen ' + gen)}</h3>
          <div class="grid"></div>
        </div>
      `);
      const grid = group.querySelector('.grid');
      byGen[gen]
        .sort((a, b) => a.brand.localeCompare(b.brand) || b.year - a.year)
        .forEach(c => grid.appendChild(makeCard(c)));
      wrap.appendChild(group);
    });
  }

  function makeCard(c) {
    const card = el(`
      <article class="card" style="--brand:${brandVar(c.brand)}" tabindex="0" role="button" aria-label="${esc(c.name)} details">
        <span class="card-brand">${esc(c.brand)}</span>
        <h3>${esc(c.name)}</h3>
        <div class="card-year">${c.year} · ${c.priceNote || money(c.price)}</div>
        <ul class="card-specs">
          <li><span>CPU</span><span>${esc(c.cpu.cores)}‑core ${esc(c.cpu.clock)}</span></li>
          <li><span>GPU</span><span>${c.gpu.tflops >= 1 ? c.gpu.tflops.toFixed(2) + ' TFLOPS' : (c.gpu.tflops * 1000).toFixed(0) + ' GFLOPS'}</span></li>
          <li><span>RAM</span><span>${esc(c.ram.size)} ${esc(c.ram.type.split(' ')[0])}</span></li>
          <li><span>Storage</span><span>${esc(c.storage.type)}</span></li>
        </ul>
        <span class="card-media-badge">${c.media.discDrive ? '💿' : '🎴'} ${esc(c.media.format.split(' (')[0].split(' + ')[0])}</span>
      </article>
    `);
    const go = () => { location.hash = '#/console/' + c.id; };
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return card;
  }

  /* ============================================================
     DETAIL VIEW
     ============================================================ */
  function renderDetail(id) {
    disposeViewer();
    setActiveNav('library');
    const c = getConsoleById(id);
    if (!c) { location.hash = '#/library'; return; }

    const tflopsStr = c.gpu.tflops >= 1
      ? c.gpu.tflops.toFixed(2) + ' TFLOPS'
      : (c.gpu.tflops * 1000).toFixed(1) + ' GFLOPS';

    const view = el(`
      <section style="--brand:${brandVar(c.brand)}">
        <a class="detail-back" href="#/library" data-nav>← Back to Library</a>
        <div class="detail-top">
          <div class="viewer-panel">
            <canvas class="viewer-canvas" id="viewer"></canvas>
            <button class="viewer-btn" id="explode-btn" type="button">◨ Open console</button>
            <div class="viewer-hint" id="viewer-hint">Drag to rotate · scroll to zoom · idles into auto‑spin</div>
          </div>
          <div class="detail-info">
            <span class="detail-brand">${esc(c.brand)} · ${GENERATIONS[c.generation]}</span>
            <h1 class="detail-title">${esc(c.name)}</h1>
            <p class="detail-sub">Released ${c.year} · Launch price ${c.priceNote || money(c.price)}</p>
            <div class="detail-facts">
              <div class="fact-pill"><b>Power score</b>${c.powerScore}/100</div>
              <div class="fact-pill"><b>Media</b>${c.media.discDrive ? 'Disc drive' : 'No disc drive'}</div>
              <div class="fact-pill"><b>Resolution</b>${esc(c.resolution.split(',')[0])}</div>
              <div class="fact-pill"><b>Online</b>${esc(c.online.split(' (')[0].split(' / ')[0])}</div>
            </div>
            <div class="part-callout" id="part-callout" data-empty="true">
              <div class="pc-eyebrow">Interactive teardown</div>
              <div class="pc-body">Hit <b>Open console</b>, then hover a highlighted part — or hover a spec panel below — to see what each component is and what it does. <span class="pc-note">(Schematic layout — representative parts with this console's real specs.)</span></div>
            </div>
            <a class="detail-cta" href="#/compare?add=${c.id}">Compare this console →</a>
          </div>
        </div>

        <div class="spec-sections">
          <div class="spec-block" data-part="cpu">
            <h4>Processor</h4>
            <dl>
              <div class="row"><dt>Model</dt><dd>${esc(c.cpu.model)}</dd></div>
              <div class="row"><dt>Architecture</dt><dd>${esc(c.cpu.arch)}</dd></div>
              <div class="row"><dt>Cores / Threads</dt><dd>${c.cpu.cores} / ${c.cpu.threads}</dd></div>
              <div class="row"><dt>Clock speed</dt><dd>${esc(c.cpu.clock)}</dd></div>
            </dl>
          </div>
          <div class="spec-block" data-part="gpu">
            <h4>Graphics</h4>
            <dl>
              <div class="row"><dt>GPU</dt><dd>${esc(c.gpu.model)}</dd></div>
              <div class="row"><dt>Throughput</dt><dd>${tflopsStr}</dd></div>
              <div class="row"><dt>Clock speed</dt><dd>${esc(c.gpu.clock)}</dd></div>
            </dl>
          </div>
          <div class="spec-block" data-part="ram">
            <h4>Memory</h4>
            <dl>
              <div class="row"><dt>Size</dt><dd>${esc(c.ram.size)}</dd></div>
              <div class="row"><dt>Type</dt><dd>${esc(c.ram.type)}</dd></div>
              <div class="row"><dt>Bandwidth</dt><dd>${esc(c.ram.bandwidth)}</dd></div>
            </dl>
          </div>
          <div class="spec-block" data-part="storage">
            <h4>Storage</h4>
            <dl>
              <div class="row"><dt>Type</dt><dd>${esc(c.storage.type)}</dd></div>
              <div class="row"><dt>Capacity</dt><dd>${esc(c.storage.size)}</dd></div>
              <div class="row"><dt>Expandable</dt><dd>${esc(c.storage.expandable)}</dd></div>
            </dl>
          </div>
          <div class="spec-block" data-part="media">
            <h4>Media</h4>
            <dl>
              <div class="row"><dt>Game format</dt><dd>${esc(c.media.format)}</dd></div>
              <div class="row"><dt>Disc drive</dt><dd>${c.media.discDrive ? 'Yes' : 'No'}</dd></div>
              <div class="row"><dt>Notes</dt><dd>${esc(c.media.detail)}</dd></div>
            </dl>
          </div>
          <div class="spec-block">
            <h4>Platform</h4>
            <dl>
              <div class="row"><dt>Release year</dt><dd>${c.year}</dd></div>
              <div class="row"><dt>Launch price</dt><dd>${esc(c.priceNote || money(c.price))}</dd></div>
              <div class="row"><dt>Resolution</dt><dd>${esc(c.resolution)}</dd></div>
              <div class="row"><dt>Backward compat.</dt><dd>${esc(c.backwardCompat)}</dd></div>
              <div class="row"><dt>Online service</dt><dd>${esc(c.online)}</dd></div>
            </dl>
          </div>
        </div>
      </section>
    `);
    app.innerHTML = '';
    app.appendChild(view);

    // --- interactive teardown wiring ---
    const canvas = view.querySelector('#viewer');
    const callout = view.querySelector('#part-callout');
    const btn = view.querySelector('#explode-btn');
    const hint = view.querySelector('#viewer-hint');

    function showPartCallout(key) {
      const info = key ? partInfo(c, key) : null;
      if (!info) {
        callout.dataset.empty = 'true';
        callout.innerHTML = `
          <div class="pc-eyebrow">Interactive teardown</div>
          <div class="pc-body">Hit <b>Open console</b>, then hover a highlighted part — or hover a spec panel below — to see what each component is and what it does. <span class="pc-note">(Schematic layout — representative parts with this console's real specs.)</span></div>`;
        view.querySelectorAll('.spec-block.part-active').forEach(b => b.classList.remove('part-active'));
        return;
      }
      callout.dataset.empty = 'false';
      callout.innerHTML = `
        <div class="pc-eyebrow">Component</div>
        <div class="pc-name">${esc(info.name)}</div>
        <div class="pc-body">${esc(info.text)}</div>
        <div class="pc-spec">${esc(info.spec)}</div>`;
      view.querySelectorAll('.spec-block').forEach(b =>
        b.classList.toggle('part-active', b.getAttribute('data-part') === key));
    }

    if (ConsoleViewer.available) {
      try {
        activeViewer = ConsoleViewer.create(canvas, c, {
          onHover: key => showPartCallout(key)
        });
      } catch (err) {
        console.error('3D viewer failed', err);
        canvas.parentElement.innerHTML = '<div class="viewer-hint" style="position:static;padding:40px">3D viewer unavailable (Three.js failed to load).</div>';
      }
    } else {
      canvas.parentElement.innerHTML = '<div class="viewer-hint" style="position:static;padding:40px">3D viewer requires Three.js (offline / CDN blocked).</div>';
    }

    // Open / close teardown
    if (btn && activeViewer && activeViewer.hasTeardown) {
      btn.addEventListener('click', () => {
        const open = !activeViewer.isExploded();
        activeViewer.setExploded(open);
        btn.classList.toggle('active', open);
        btn.textContent = open ? '▣ Close console' : '◨ Open console';
        hint.textContent = open
          ? 'Hover a part to identify it · drag to rotate · scroll to zoom'
          : 'Drag to rotate · scroll to zoom · idles into auto‑spin';
        if (!open) showPartCallout(null);
      });
    } else if (btn) {
      btn.style.display = 'none';
    }

    // Spec panels ↔ 3D parts (bidirectional highlight)
    view.querySelectorAll('.spec-block[data-part]').forEach(block => {
      const key = block.getAttribute('data-part');
      block.addEventListener('mouseenter', () => {
        if (activeViewer && activeViewer.setHighlight) activeViewer.setHighlight(key);
        showPartCallout(key);
      });
      block.addEventListener('mouseleave', () => {
        if (activeViewer && activeViewer.setHighlight) activeViewer.setHighlight(null);
        showPartCallout(null);
      });
    });
  }

  /* Component descriptions surfaced in the teardown callout.
     Text is generic ("what is what"); the spec line is pulled live per console. */
  function partInfo(c, key) {
    const disc = c.media.discDrive;
    const tf = c.gpu.tflops >= 1
      ? c.gpu.tflops.toFixed(2) + ' TFLOPS'
      : (c.gpu.tflops * 1000).toFixed(0) + ' GFLOPS';
    const map = {
      board:   { name: 'Motherboard',      text: 'The main circuit board that connects every component and routes power and data between them.', spec: c.brand + ' custom mainboard' },
      cpu:     { name: 'CPU — Processor',  text: 'Runs game logic, physics, AI and the operating system — the console’s brain.', spec: c.cpu.model + ' · ' + c.cpu.cores + '-core @ ' + c.cpu.clock },
      gpu:     { name: 'GPU — Graphics',   text: 'Renders every frame you see, handling lighting, textures and effects.', spec: c.gpu.model + ' · ' + tf },
      ram:     { name: 'Memory (RAM)',     text: 'Fast working memory holding the game and data currently in use.', spec: c.ram.size + ' ' + c.ram.type + ' · ' + c.ram.bandwidth },
      storage: { name: 'Storage',          text: 'Keeps installed games, saves and system software between sessions.', spec: c.storage.size + ' (' + c.storage.type + ')' },
      media:   { name: disc ? 'Optical Disc Drive' : 'Game Card Slot',
                 text: disc ? 'Reads physical game discs and (on some models) movies.' : 'Reads solid-state game cartridges/cards — no moving parts.',
                 spec: c.media.format },
      psu:     { name: 'Power Supply',     text: 'Converts wall power into the low, stable voltages the electronics need.', spec: 'Power delivery unit' },
      cooling: { name: 'Cooling',          text: 'Fan and heatsink that pull heat off the CPU/GPU to prevent throttling.', spec: 'Active fan + heatsink' }
    };
    return map[key] || null;
  }

  /* ============================================================
     COMPARE VIEW
     ============================================================ */
  // Comparison rows: label, group flag, accessor -> numeric value (or null),
  // formatter -> display string, and "higher is better" direction.
  const COMPARE_ROWS = [
    { group: 'Processor' },
    { label: 'CPU model', val: c => null, fmt: c => c.cpu.model },
    { label: 'Architecture', val: c => null, fmt: c => c.cpu.arch },
    { label: 'Cores', val: c => c.cpu.cores, fmt: c => c.cpu.cores, dir: 1 },
    { label: 'Threads', val: c => c.cpu.threads, fmt: c => c.cpu.threads, dir: 1 },
    { label: 'CPU clock', val: c => c.cpu.clockGHz, fmt: c => c.cpu.clock, dir: 1 },
    { group: 'Graphics' },
    { label: 'GPU', val: c => null, fmt: c => c.gpu.model },
    { label: 'Throughput', val: c => c.gpu.tflops, fmt: c => c.gpu.tflops >= 1 ? c.gpu.tflops.toFixed(2) + ' TF' : (c.gpu.tflops * 1000).toFixed(1) + ' GF', dir: 1 },
    { group: 'Memory' },
    { label: 'RAM size', val: c => c.ram.sizeGB, fmt: c => c.ram.size, dir: 1 },
    { label: 'RAM type', val: c => null, fmt: c => c.ram.type },
    { label: 'Bandwidth', val: c => c.ram.bandwidthGB, fmt: c => c.ram.bandwidth, dir: 1 },
    { group: 'Storage & Media' },
    { label: 'Storage type', val: c => null, fmt: c => c.storage.type },
    { label: 'Capacity', val: c => c.storage.sizeGB, fmt: c => c.storage.size, dir: 1 },
    { label: 'Game media', val: c => null, fmt: c => c.media.format },
    { label: 'Disc drive', val: c => null, fmt: c => c.media.discDrive ? 'Yes' : 'No' },
    { group: 'Platform' },
    { label: 'Release year', val: c => c.year, fmt: c => c.year, dir: 1 },
    { label: 'Launch price', val: c => c.price, fmt: c => c.priceNote || money(c.price), dir: -1 },
    { label: 'Resolution', val: c => null, fmt: c => c.resolution },
    { label: 'Backward compat.', val: c => null, fmt: c => c.backwardCompat },
    { label: 'Power score', val: c => c.powerScore, fmt: c => c.powerScore + '/100', dir: 1 }
  ];

  function renderCompare(addId) {
    disposeViewer();
    setActiveNav('compare');

    if (addId && !compareState.selected.includes(addId) && compareState.selected.length < 3) {
      compareState.selected.push(addId);
    }

    const view = el(`
      <section>
        <div class="page-head">
          <h1>Compare Consoles</h1>
          <p>Pick 2 or 3 consoles. The strongest value in each row is highlighted in green.</p>
        </div>
        <div class="compare-picker">
          <h2>Select up to 3</h2>
          <p>Chosen: <b id="sel-count">${compareState.selected.length}</b> / 3</p>
          <div class="chip-grid" id="chip-grid"></div>
          <div class="compare-hint" id="compare-hint"></div>
        </div>
        <div id="compare-output"></div>
      </section>
    `);
    app.innerHTML = '';
    app.appendChild(view);

    const chipGrid = view.querySelector('#chip-grid');
    CONSOLES.forEach(c => {
      const selected = compareState.selected.includes(c.id);
      const atLimit = compareState.selected.length >= 3 && !selected;
      const chip = el(`
        <button class="chip ${selected ? 'selected' : ''}" style="--brand:${brandVar(c.brand)}"
                ${atLimit ? 'aria-disabled="true"' : ''} data-id="${c.id}">
          <span class="dot"></span>${esc(c.name)}
        </button>
      `);
      chip.addEventListener('click', () => {
        const idx = compareState.selected.indexOf(c.id);
        if (idx >= 0) compareState.selected.splice(idx, 1);
        else if (compareState.selected.length < 3) compareState.selected.push(c.id);
        renderCompare();
      });
      chipGrid.appendChild(chip);
    });

    paintComparison(view.querySelector('#compare-output'), view.querySelector('#compare-hint'));
  }

  function paintComparison(out, hint) {
    const chosen = compareState.selected.map(getConsoleById).filter(Boolean);
    if (chosen.length < 2) {
      hint.textContent = 'Select at least 2 consoles to see the comparison.';
      out.innerHTML = '';
      return;
    }
    hint.textContent = '';

    // Build table
    let html = '<div class="compare-table-wrap"><table class="compare"><thead><tr><th></th>';
    chosen.forEach(c => {
      html += `<th style="--brand:${brandVar(c.brand)}"><span class="th-brand">${esc(c.brand)}</span>${esc(c.name)}</th>`;
    });
    html += '</tr></thead><tbody>';

    COMPARE_ROWS.forEach(row => {
      if (row.group) {
        html += `<tr class="group-row"><th colspan="${chosen.length + 1}">${row.group}</th></tr>`;
        return;
      }
      // determine winner(s)
      let winners = new Set();
      if (row.dir) {
        const vals = chosen.map(row.val);
        if (vals.every(v => typeof v === 'number' && !isNaN(v))) {
          const best = row.dir > 0 ? Math.max(...vals) : Math.min(...vals);
          vals.forEach((v, i) => { if (v === best) winners.add(i); });
          // if everyone ties, highlight nobody
          if (winners.size === chosen.length) winners.clear();
        }
      }
      html += `<tr><th>${row.label}</th>`;
      chosen.forEach((c, i) => {
        html += `<td class="${winners.has(i) ? 'win' : ''}">${esc(row.fmt(c))}</td>`;
      });
      html += '</tr>';
    });
    html += '</tbody></table></div>';

    // Power score bar chart
    const maxScore = Math.max(...chosen.map(c => c.powerScore));
    html += `
      <div class="power-chart">
        <h3>Relative power score</h3>
        <p class="sub">Log-weighted blend of GPU throughput, RAM and memory bandwidth (100 = most powerful across the whole library).</p>
        ${chosen.map(c => `
          <div class="bar-row" style="--brand:${brandVar(c.brand)}">
            <span class="bar-label">${esc(c.name)}</span>
            <div class="bar-track"><div class="bar-fill" data-w="${c.powerScore}"></div></div>
            <span class="bar-val">${c.powerScore}</span>
          </div>
        `).join('')}
      </div>
    `;

    out.innerHTML = html;
    // animate bars after layout
    requestAnimationFrame(() => {
      out.querySelectorAll('.bar-fill').forEach(b => { b.style.width = b.dataset.w + '%'; });
    });
  }

  /* ============================================================
     ROUTER
     ============================================================ */
  function router() {
    const raw = location.hash.replace(/^#\/?/, '') || 'library';
    const [path, query] = raw.split('?');
    const parts = path.split('/');

    if (parts[0] === 'console' && parts[1]) {
      renderDetail(parts[1]);
    } else if (parts[0] === 'compare') {
      let addId = null;
      if (query) {
        const m = query.split('&').map(kv => kv.split('='));
        const add = m.find(kv => kv[0] === 'add');
        if (add) addId = add[1];
      }
      renderCompare(addId);
    } else {
      renderLibrary();
    }
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', router);
  window.addEventListener('DOMContentLoaded', router);
  // in case DOMContentLoaded already fired (scripts at end of body)
  if (document.readyState !== 'loading') router();
})();
