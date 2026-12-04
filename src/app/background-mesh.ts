type Point = { x: number; y: number };
type Node = Point & { phase: number; speed: number; heat: number };

/** A jittered triangular lattice keeps nodes in the middle even as they wander. */
export function animateMesh(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nodes: Node[] = [], edges: [number, number][] = [], positions: Point[] = [];
  let width = 0, height = 0, step = 0, time = 0, frame = 0, last = 0;
  let pointer: Point | undefined;

  function resize() {
    width = canvas.clientWidth; height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    step = Math.max(98, width < 650 ? 110 : 148, Math.sqrt(width * height / 105));
    const cols = Math.ceil(width / step) + 3, rows = Math.ceil(height / step) + 3;
    nodes.length = edges.length = positions.length = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = nodes.length;
      nodes.push({ x: (c - 1 + (r % 2) / 2 + (Math.random() - .5) * .55) * step,
        y: (r - .7 + (Math.random() - .5) * .55) * step,
        phase: Math.random() * Math.PI * 2, speed: .55 + Math.random() * .5, heat: 0 });
      positions.push({ x: 0, y: 0 });
      if (c) edges.push([i - 1, i]);
      if (r) {
        edges.push([i - cols, i]);
        const diagonal = c + (r % 2 ? 1 : -1);
        if (diagonal >= 0 && diagonal < cols) edges.push([(r - 1) * cols + diagonal, i]);
      }
    }
    draw();
  }

  function draw() {
    const g = ctx!;
    const light = document.documentElement.dataset['theme'] === 'light';
    const ink = light ? '18,102,87' : '105,213,185';
    const green = light ? '0,127,64' : '97,255,149';
    const t = reduced.matches ? 0 : time;
    g.clearRect(0, 0, width, height);
    function line(a: Point, b: Point, color: string) {
      g.strokeStyle = color; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    function dot(p: Point, radius: number, color: string) {
      g.fillStyle = color; g.beginPath(); g.arc(p.x, p.y, radius, 0, 2 * Math.PI); g.fill();
    }
    for (const [i, n] of nodes.entries()) {
      const p = positions[i], a = n.phase + t * n.speed;
      p.x = n.x + step * (.22 * Math.sin(a) + .08 * Math.cos(.7 * a + n.phase));
      p.y = n.y + step * (.23 * Math.cos(.8 * a + n.phase) + .08 * Math.sin(1.3 * a));
      n.heat = pointer ? Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / 190) : 0;
    }
    for (const [i, j] of edges) {
      const a = positions[i], b = positions[j], heat = Math.max(nodes[i].heat, nodes[j].heat);
      const depth = Math.max(0, 1 - Math.hypot(a.x - b.x, a.y - b.y) / (2 * step));
      line(a, b, `rgba(${heat ? green : ink},${.09 + .18 * depth + .45 * heat})`);
      if (heat > .35 && !reduced.matches) {
        const f = (t * .85 + nodes[i].phase + j * .17) % 1;
        dot({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }, 1.6, `rgba(${green},${heat})`);
      }
    }
    nodes.forEach((n, i) => {
      const p = positions[i], h = n.heat;
      if (h > .1) {
        const radius = 5 + 19 * h;
        const halo = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        halo.addColorStop(0, `rgba(${green},${.48 * h})`); halo.addColorStop(1, `rgba(${green},0)`);
        g.fillStyle = halo; g.fillRect(p.x - radius, p.y - radius, 2 * radius, 2 * radius);
        if (pointer && h > .32) line(p, pointer, `rgba(${green},${.5 * h})`);
      }
      dot(p, 1.7 + (i % 3) * .42 + 2 * h, `rgba(${h ? green : ink},${.54 + .45 * h})`);
    });
    if (pointer) dot(pointer, 2.6, `rgb(${green})`);
  }

  function tick(now: number) {
    if (!last || now - last >= 1000 / 32) {
      time += last ? Math.min((now - last) / 1000, .1) : 0;
      last = now; draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); last = 0;
    if (document.hidden) { pointer = undefined; return; }
    draw();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  function move(e: PointerEvent) {
    pointer = e.pointerType === 'touch' ? undefined : { x: e.clientX, y: e.clientY };
    if (reduced.matches) draw();
  }
  function leave() { pointer = undefined; if (reduced.matches) draw(); }
  const stop = new AbortController(), opts = { signal: stop.signal, passive: true };
  window.addEventListener('pointermove', move, opts);
  document.documentElement.addEventListener('pointerleave', leave, opts);
  window.addEventListener('blur', leave, opts);
  window.addEventListener('resize', resize, opts);
  reduced.addEventListener('change', sync, opts);
  document.addEventListener('visibilitychange', sync, opts);
  const theme = new MutationObserver(() => { if (reduced.matches) draw(); });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  resize(); sync();
  return () => { stop.abort(); theme.disconnect(); cancelAnimationFrame(frame); };
}
