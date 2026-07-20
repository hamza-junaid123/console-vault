/* ============================================================
   Console Vault — 3D viewer + interactive teardown
   ------------------------------------------------------------
   Three.js r128 (global build). Two modes per viewer:
     • Assembled — stylized outer shell (per-console builders).
     • Exploded  — shell fades, internal parts fan out into
                   labeled layers; hover a part to highlight it
                   and surface "what is what" (via opts.onHover).
   Internals are a schematic (representative parts + real specs),
   not a physically accurate disassembly.
   ============================================================ */

const ConsoleViewer = (function () {

  const ACCENT = 0x7c5cff;

  /* -------- geometry helpers -------- */
  function box(w, h, d, color, opts = {}) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      metalness: opts.metalness != null ? opts.metalness : 0.35,
      roughness: opts.roughness != null ? opts.roughness : 0.55,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 1
    });
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  }
  function cyl(rTop, rBot, h, color, seg, opts = {}) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      metalness: opts.metalness != null ? opts.metalness : 0.4,
      roughness: opts.roughness != null ? opts.roughness : 0.5,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 1
    });
    return new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg || 32), mat);
  }
  function at(mesh, x, y, z) { mesh.position.set(x, y, z); return mesh; }

  /* -------- per-console OUTER SHELL builders -------- */
  const BUILDERS = {
    ps5(g, c) {
      g.add(at(box(1.1, 4.2, 3.2, 0x111114, { roughness: 0.4 }), 0, 0, 0));
      g.add(at(box(0.55, 4.6, 3.5, c.color, { metalness: 0.2, roughness: 0.35 }), -0.95, 0.1, 0));
      g.add(at(box(0.55, 4.6, 3.5, c.color, { metalness: 0.2, roughness: 0.35 }), 0.95, 0.1, 0));
      g.add(at(box(0.2, 3.6, 0.12, 0x2e6cff, { emissive: 0x2e6cff, emissiveIntensity: 1.4 }), 0, 0, 1.62));
      g.add(at(box(1.15, 0.5, 3.25, 0x0a0a0c), 0, 2.2, 0));
    },
    ps4(g, c) {
      const b = box(4.6, 1.5, 3.6, c.color, { roughness: 0.35 }); b.rotation.z = 0.14; g.add(b);
      const m = at(box(4.62, 0.75, 3.62, 0x08080a, { roughness: 0.7 }), 0, 0.38, 0); m.rotation.z = 0.14; g.add(m);
      g.add(at(box(0.05, 0.9, 2.4, 0x2e6cff, { emissive: 0x2e6cff, emissiveIntensity: 1.2 }), -0.02, 0.35, 0));
    },
    ps3(g, c) {
      g.add(box(5.0, 1.7, 3.6, c.color, { roughness: 0.15, metalness: 0.5 }));
      g.add(at(box(5.02, 0.5, 3.62, 0x151517, { roughness: 0.2, metalness: 0.6 }), 0, 0.65, 0));
      g.add(at(cyl(0.28, 0.28, 0.1, 0x2e6cff, 24, { emissive: 0x2e6cff, emissiveIntensity: 1.2 }), 1.9, 0.2, 1.82).rotateX(Math.PI / 2));
    },
    ps2(g, c) {
      g.add(box(4.4, 1.1, 3.0, c.color, { roughness: 0.4 }));
      g.add(at(box(2.2, 0.4, 0.05, 0x2a2a30), 0, -0.1, 1.53));
      g.add(at(box(0.35, 0.35, 0.06, 0x2e6cff, { emissive: 0x2e6cff, emissiveIntensity: 1.3 }), 1.7, 0.2, 1.53));
    },
    xsx(g, c) {
      g.add(box(2.6, 5.0, 2.6, c.color, { roughness: 0.6 }));
      g.add(at(cyl(1.15, 1.15, 0.14, 0x0f0f10, 40), 0, 2.55, 0));
      g.add(at(cyl(1.02, 1.02, 0.18, 0x123d18, 40, { emissive: 0x1f7a2e, emissiveIntensity: 0.9 }), 0, 2.6, 0));
      g.add(at(box(0.4, 0.4, 0.06, 0x4caf50, { emissive: 0x4caf50, emissiveIntensity: 1.2 }), 0, -1.8, 1.33));
    },
    xone(g, c) {
      g.add(box(5.0, 1.6, 3.8, c.color, { roughness: 0.75 }));
      g.add(at(box(2.5, 1.62, 3.82, 0x090909, { roughness: 0.35 }), -1.2, 0, 0));
      g.add(at(box(0.5, 0.5, 0.06, 0xffffff, { emissive: 0x88ff99, emissiveIntensity: 0.6 }), -2.2, 0, 1.92));
    },
    x360(g, c) {
      g.add(box(1.7, 4.4, 3.2, c.color, { roughness: 0.5 }));
      g.add(at(box(1.72, 4.42, 1.4, 0xf7f7f5, { roughness: 0.4 }), 0, 0, 0));
      g.add(at(box(0.9, 0.2, 3.22, 0xcfcfca), 0, 0, 0));
      g.add(at(cyl(0.4, 0.4, 0.12, 0x1f7a2e, 28, { emissive: 0x2ecc71, emissiveIntensity: 1.1 }), 0, -1.6, 1.61).rotateX(Math.PI / 2));
    },
    switch(g, c) {
      g.add(box(4.6, 2.7, 0.35, c.color, { roughness: 0.5 }));
      g.add(at(box(4.0, 2.3, 0.12, 0x05070d, { roughness: 0.2, metalness: 0.1 }), 0, 0, 0.2));
      g.add(at(box(0.7, 2.7, 0.4, 0x2e6cff, { roughness: 0.4 }), -2.65, 0, 0));
      g.add(at(box(0.7, 2.7, 0.4, 0xe60012, { roughness: 0.4 }), 2.65, 0, 0));
      g.add(at(cyl(0.16, 0.16, 0.2, 0x111, 20), -2.65, 0.7, 0.25).rotateX(Math.PI / 2));
      g.add(at(cyl(0.16, 0.16, 0.2, 0x111, 20), 2.65, -0.6, 0.25).rotateX(Math.PI / 2));
    },
    switch2(g, c) {
      g.add(box(5.6, 3.0, 0.38, c.color, { roughness: 0.5 }));
      g.add(at(box(5.0, 2.6, 0.12, 0x05070d, { roughness: 0.2 }), 0, 0, 0.22));
      g.add(at(box(0.75, 3.0, 0.42, 0x1b1b1f, { roughness: 0.45 }), -3.15, 0, 0));
      g.add(at(box(0.75, 3.0, 0.42, 0x1b1b1f, { roughness: 0.45 }), 3.15, 0, 0));
      g.add(at(box(0.12, 3.0, 0.44, 0x2e6cff, { emissive: 0x2e6cff, emissiveIntensity: 0.7 }), -2.82, 0, 0));
      g.add(at(box(0.12, 3.0, 0.44, 0xe60012, { emissive: 0xe60012, emissiveIntensity: 0.7 }), 2.82, 0, 0));
    },
    wii(g, c) {
      g.add(box(1.1, 4.4, 3.1, c.color, { roughness: 0.35 }));
      g.add(at(box(0.9, 0.25, 2.6, 0xdedede), 0.12, 1.2, 0));
      g.add(at(box(0.4, 0.4, 0.05, 0x2e6cff, { emissive: 0x2e6cff, emissiveIntensity: 0.9 }), 0.12, -1.5, 1.56));
      g.add(at(box(2.2, 0.3, 2.6, 0xcccccc, { roughness: 0.5 }), 0, -2.3, 0));
    },
    gamecube(g, c) {
      g.add(box(3.4, 2.8, 3.4, c.color, { roughness: 0.45 }));
      g.add(at(cyl(1.0, 1.0, 0.35, 0x3a2e70, 32), 0, 1.55, 0));
      g.add(at(box(0.3, 1.1, 0.3, 0x3a2e70), -1.9, 0.4, -1.2));
      g.add(at(box(0.3, 0.3, 0.3, 0x3a2e70), -1.9, 1.0, -0.4));
      g.add(at(box(0.5, 0.5, 0.06, 0x8e78ff, { emissive: 0x6c5cff, emissiveIntensity: 0.8 }), 0, -0.4, 1.72));
    },
    dreamcast(g, c) {
      g.add(box(3.6, 1.5, 3.4, c.color, { roughness: 0.55 }));
      g.add(at(cyl(1.05, 1.05, 0.3, 0xf0eee6, 32), 0, 0.85, -0.2));
      g.add(at(cyl(0.45, 0.45, 0.12, 0xff7b00, 24, { emissive: 0xff7b00, emissiveIntensity: 0.9 }), 0.9, 0.75, 1.0).rotateX(Math.PI / 2));
      g.add(at(box(1.4, 0.4, 0.06, 0x2a2a2a), 0, -0.2, 1.72));
    }
  };

  function buildShell(console_) {
    const g = new THREE.Group();
    (BUILDERS[console_.shape] || BUILDERS.ps4)(g, console_);
    const c = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());
    g.position.sub(c);
    return g;
  }

  /* -------- generic INTERNAL parts (schematic teardown) -------- */
  function baseOf(m) {
    return {
      color: m.material.color.getHex(),
      emissive: m.material.emissive.getHex(),
      emiInt: m.material.emissiveIntensity
    };
  }
  function slab(w, h, d, color, opts = {}) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color, metalness: opts.metalness != null ? opts.metalness : 0.45,
        roughness: opts.roughness != null ? opts.roughness : 0.5,
        transparent: true, opacity: 1
      })
    );
    return m;
  }

  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  function buildInternals(console_, S, root) {
    // Scale the schematic to the shell, but cap it so very tall consoles
    // (Series X, Wii) don't push the top layer off the top of the panel.
    const U = Math.min(S, 4.4) / 6;
    const parts = [];
    function add(key, label, mesh, home, exploded) {
      mesh.userData.partKey = key;
      const grp = new THREE.Group();
      grp.add(mesh);
      grp.position.copy(home.clone().multiplyScalar(U));
      root.add(grp);
      parts.push({
        key, label, group: grp, meshes: [mesh], bases: [baseOf(mesh)],
        home: home.clone().multiplyScalar(U),
        exploded: exploded.clone().multiplyScalar(U)
      });
    }

    // Exploded layout = 4 clearly separated vertical bands (bottom → top),
    // with the two items in each middle band spread apart horizontally so
    // their screen labels don't collide.
    add('board', 'Motherboard', slab(4.0, 0.18, 3.0, 0x184d24, { roughness: 0.6 }),
        V(0, -0.1, 0), V(1.2, -3.6, 0));
    add('psu', 'Power Supply', slab(1.3, 0.6, 2.4, 0x2b2f3a),
        V(-1.3, 0.25, 0), V(-3.4, -3.6, 0));
    add('cpu', 'CPU', slab(0.85, 0.28, 0.85, 0xd7dbe2, { metalness: 0.8, roughness: 0.3 }),
        V(-0.7, 0.25, 0.5), V(-3.4, -0.6, 0));
    add('gpu', 'GPU', slab(1.05, 0.26, 1.05, 0x9aa0aa, { metalness: 0.75, roughness: 0.35 }),
        V(0.6, 0.25, -0.5), V(0, -0.6, 0));
    add('ram', 'Memory', slab(0.9, 0.5, 1.35, 0xc9a24a, { metalness: 0.7, roughness: 0.35 }),
        V(0.1, 0.35, 1.05), V(3.4, -0.6, 0));
    add('storage', 'Storage', slab(1.15, 0.32, 1.65, 0x3a4150, { metalness: 0.6 }),
        V(-1.0, 0.4, -0.6), V(-2.6, 2.4, 0));
    add('cooling', 'Cooling', cyl(0.6, 0.6, 0.4, 0x5a6070, 28, { metalness: 0.7 }),
        V(0.7, 0.55, 0.4), V(2.6, 2.4, 0));

    const disc = console_.media.discDrive;
    add('media', disc ? 'Disc Drive' : 'Card Slot',
        disc ? slab(2.6, 0.5, 2.0, 0x20242e) : slab(1.4, 0.4, 0.45, 0x20242e),
        V(0, 0.75, 0), V(0, 4.8, 0));

    return parts;
  }

  /* -------- viewer factory -------- */
  function create(canvas, console_, opts = {}) {
    const onHover = opts.onHover || function () {};
    const panel = canvas.parentElement;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(6, 8, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0x8899ff, 0.6); rim.position.set(-6, 2, -5); scene.add(rim);
    const fill = new THREE.PointLight(ACCENT, 0.5, 40); fill.position.set(0, -4, 6); scene.add(fill);

    const pivot = new THREE.Group();
    const shell = buildShell(console_);
    pivot.add(shell);

    const shellMeshes = [];
    shell.traverse(o => { if (o.isMesh) shellMeshes.push(o); });

    const size = new THREE.Box3().setFromObject(shell).getSize(new THREE.Vector3());
    const S = Math.max(size.x, size.y, size.z);

    const internals = new THREE.Group();
    internals.visible = false;
    const parts = buildInternals(console_, S, internals);
    const pickMeshes = [];
    parts.forEach(p => p.meshes.forEach(m => pickMeshes.push(m)));
    pivot.add(internals);
    scene.add(pivot);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(5.5, 48),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })
    );
    disc.rotation.x = -Math.PI / 2; disc.position.y = -3.4; scene.add(disc);

    /* -------- floating HTML labels -------- */
    const labelLayer = document.createElement('div');
    labelLayer.className = 'viewer-labels';
    panel.appendChild(labelLayer);
    parts.forEach(p => {
      const l = document.createElement('div');
      l.className = 'vlabel';
      l.textContent = p.label;
      l.style.display = 'none';
      l.addEventListener('mouseenter', () => setHover(p.key));
      l.addEventListener('mouseleave', () => setHover(null));
      labelLayer.appendChild(l);
      p.labelEl = l;
    });

    /* -------- state -------- */
    let radius = 12, theta = 0.7, phi = 1.15, targetRadius = radius;
    let autoRotate = true, idleTimer = null;
    let dragging = false, lastX = 0, lastY = 0;
    let explodeAmt = 0, explodeTarget = 0;
    let hoverKey = null, externalKey = null;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tmpV = new THREE.Vector3();

    function keyOf(obj) {
      let o = obj;
      while (o) { if (o.userData && o.userData.partKey) return o.userData.partKey; o = o.parent; }
      return null;
    }
    function setHover(k) {
      if (k === hoverKey) return;
      hoverKey = k;
      applyHighlight();
      onHover(k);
    }
    function applyHighlight() {
      const eff = hoverKey || externalKey;
      parts.forEach(p => {
        const hi = eff && p.key === eff;
        const dim = eff && !hi;
        p.meshes.forEach((m, i) => {
          if (hi) { m.material.emissive.setHex(ACCENT); m.material.emissiveIntensity = 0.9; m.material.opacity = 1; }
          else {
            const b = p.bases[i];
            m.material.emissive.setHex(b.emissive);
            m.material.emissiveIntensity = b.emiInt;
            m.material.opacity = dim ? 0.22 : 1;
          }
        });
        p.group.scale.setScalar(hi ? 1.18 : 1);
        if (p.labelEl) {
          p.labelEl.classList.toggle('active', !!hi);
          p.labelEl.classList.toggle('dim', !!dim);
        }
      });
    }

    /* -------- resize / camera -------- */
    function resize() {
      const w = canvas.clientWidth || panel.clientWidth;
      const h = canvas.clientHeight || panel.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    function updateCamera() {
      radius += (targetRadius - radius) * 0.12;
      phi = Math.max(0.25, Math.min(Math.PI - 0.25, phi));
      camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = radius * Math.cos(phi);
      camera.position.z = radius * Math.sin(phi) * Math.cos(theta);
      camera.lookAt(0, 0, 0);
    }

    /* -------- interaction -------- */
    function pauseAuto() {
      autoRotate = false;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { autoRotate = true; }, 2500);
    }
    function onDown(e) {
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      lastX = p.clientX; lastY = p.clientY;
      pauseAuto();
    }
    function onMove(e) {
      if (!dragging) return;
      const p = e.touches ? e.touches[0] : e;
      theta -= (p.clientX - lastX) * 0.01;
      phi   -= (p.clientY - lastY) * 0.01;
      lastX = p.clientX; lastY = p.clientY;
      pauseAuto();
      if (e.cancelable) e.preventDefault();
    }
    function onUp() { dragging = false; }
    function onWheel(e) {
      targetRadius = Math.max(6, Math.min(24, targetRadius + e.deltaY * 0.012));
      pauseAuto();
      e.preventDefault();
    }
    function onPointerMove(e) {
      if (explodeAmt < 0.5) return;          // picking only when opened
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickMeshes, false);
      setHover(hits.length ? keyOf(hits[0].object) : null);
    }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('resize', resize);

    /* -------- render loop -------- */
    let raf = null, disposed = false;
    function loop() {
      if (disposed) return;
      raf = requestAnimationFrame(loop);

      explodeAmt += (explodeTarget - explodeAmt) * 0.1;
      const opening = explodeAmt > 0.02;
      internals.visible = opening;
      internals.scale.setScalar(0.4 + 0.6 * explodeAmt);
      parts.forEach(p => p.group.position.lerpVectors(p.home, p.exploded, explodeAmt));

      const op = 1 - 0.9 * explodeAmt;
      shellMeshes.forEach(m => { m.material.transparent = opening; m.material.opacity = op; });

      if (autoRotate && !dragging && explodeTarget < 0.5) theta += 0.004;
      updateCamera();
      renderer.render(scene, camera);
      updateLabels();
    }
    function updateLabels() {
      if (explodeAmt < 0.05) {
        if (labelLayer.style.opacity !== '0') labelLayer.style.opacity = '0';
        parts.forEach(p => { if (p.labelEl.style.display !== 'none') p.labelEl.style.display = 'none'; });
        return;
      }
      labelLayer.style.opacity = String(Math.min(1, (explodeAmt - 0.05) / 0.3));
      const w = canvas.clientWidth, h = canvas.clientHeight;

      // project each part to screen space
      const items = [];
      parts.forEach(p => {
        p.group.getWorldPosition(tmpV);
        tmpV.project(camera);
        if (tmpV.z > 1) { p.labelEl.style.display = 'none'; return; }
        p.labelEl.style.display = '';
        items.push({
          el: p.labelEl,
          x: (tmpV.x * 0.5 + 0.5) * w,
          y: (-tmpV.y * 0.5 + 0.5) * h,
          wd: p.labelEl.offsetWidth || 64,
          ht: p.labelEl.offsetHeight || 22
        });
      });

      // push overlapping labels downward so they stay readable
      items.sort((a, b) => a.y - b.y);
      for (let i = 0; i < items.length; i++) {
        for (let k = 0; k < i; k++) {
          const a = items[k], b = items[i];
          const overlapX = Math.abs(a.x - b.x) < (a.wd + b.wd) / 2 + 6;
          const overlapY = (b.y - a.y) < (a.ht + b.ht) / 2 + 4;
          if (overlapX && overlapY) b.y = a.y + (a.ht + b.ht) / 2 + 4;
        }
      }
      items.forEach(it => {
        it.el.style.transform = `translate(-50%,-50%) translate(${it.x}px,${it.y}px)`;
      });
    }

    resize();
    requestAnimationFrame(resize);
    loop();

    return {
      resize,
      hasTeardown: true,
      setExploded(on) {
        explodeTarget = on ? 1 : 0;
        targetRadius = on ? 10.5 : 12;
        if (!on) { hoverKey = null; externalKey = null; applyHighlight(); }
      },
      isExploded() { return explodeTarget > 0.5; },
      setHighlight(k) { externalKey = k; applyHighlight(); },
      dispose() {
        disposed = true;
        if (raf) cancelAnimationFrame(raf);
        if (idleTimer) clearTimeout(idleTimer);
        canvas.removeEventListener('mousedown', onDown);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        canvas.removeEventListener('touchstart', onDown);
        canvas.removeEventListener('touchmove', onMove);
        canvas.removeEventListener('touchend', onUp);
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', resize);
        if (labelLayer.parentNode) labelLayer.parentNode.removeChild(labelLayer);
        scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose());
        });
        renderer.dispose();
      }
    };
  }

  return { create, available: typeof THREE !== 'undefined' };
})();
