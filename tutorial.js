/* Shared tutorial engine. No form values, clicks, order functions or storage are modified. */
(() => {
  'use strict';
  function mount(config) {
    const baseConfig = config;
    let steps = config.steps;
    const launch = document.querySelector(config.launcher || '[data-tutorial-launch]');
    if (!launch || !steps?.length || launch.dataset.tutorialMounted) return;
    launch.dataset.tutorialMounted = 'true';

    const bubble = document.createElement('aside');
    bubble.className = 'nina-tutorial-bubble';
    bubble.id = 'nina-tutorial-bubble';
    bubble.setAttribute('aria-labelledby', 'nina-tutorial-title');
    bubble.hidden = true;
    bubble.innerHTML = `
      <div class="nina-tutorial-content">
        <div class="nina-tutorial-top">
          <span class="nina-tutorial-count"></span>
          <button type="button" class="nina-tutorial-close" aria-label="使い方ガイドを閉じる">× 閉じる</button>
        </div>
        <div class="nina-tutorial-reading" aria-live="polite" aria-atomic="true">
          <p class="nina-tutorial-title" id="nina-tutorial-title"></p>
          <p class="nina-tutorial-description"></p>
          <button type="button" class="nina-tutorial-action" hidden></button>
        </div>
        <div class="nina-tutorial-controls">
          <button type="button" class="nina-tutorial-prev">← 前へ</button>
          <button type="button" class="nina-tutorial-next">次へ →</button>
        </div>
      </div>`;
    document.body.append(bubble);
    const get = selector => bubble.querySelector(selector);
    const prev = get('.nina-tutorial-prev');
    const next = get('.nina-tutorial-next');
    const close = get('.nina-tutorial-close');
    const action = get('.nina-tutorial-action');
    const controls = get('.nina-tutorial-controls');
    launch.setAttribute('aria-controls', bubble.id);
    launch.setAttribute('aria-pressed', 'false');

    let active = false, index = 0, target = null, context = null, raf = 0, editing = false;
    let hasOpened = false, finished = false;
    const gap = 12, margin = 12;
    const visible = el => !!el?.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const first = (root, selector) => [...root.querySelectorAll(selector)].find(visible);
    function bounds() {
      const vv = window.visualViewport;
      const top = vv?.offsetTop || 0, left = vv?.offsetLeft || 0;
      const bottom = top + (vv?.height || window.innerHeight);
      const right = left + (vv?.width || window.innerWidth);
      const topEl = config.topBoundary && document.querySelector(config.topBoundary);
      const bottomEl = config.bottomBoundary && document.querySelector(config.bottomBoundary);
      const topRect = topEl?.getBoundingClientRect(), bottomRect = bottomEl?.getBoundingClientRect();
      const safeTop = topRect && topRect.top <= top + 10 && topRect.bottom > top ? Math.max(top, topRect.bottom) : top;
      const safeBottom = bottomRect && bottomRect.bottom >= bottom - 10 && bottomRect.top < bottom ? Math.min(bottom, bottomRect.top) : bottom;
      return { top: safeTop + margin, bottom: safeBottom - margin, left: left + margin, right: right - margin };
    }
    function setTarget(el) {
      if (target === el) return;
      target?.classList.remove('nina-tutorial-target');
      target = el || null;
      target?.classList.add('nina-tutorial-target');
    }
    function resolve(step) {
      if (context?.isConnected) {
        for (const s of step.context || []) {
          const root = context.closest(s);
          const found = root && first(root, step.target);
          if (found) return found;
        }
      }
      return first(document, step.target);
    }
    function setVisible(value) {
      bubble.hidden = !value;
      launch.setAttribute('aria-expanded', String(value));
    }
    function render() {
      const step = steps[index];
      get('.nina-tutorial-count').textContent = (config.label || '使い方') + '　' + (index + 1) + ' / ' + steps.length;
      get('.nina-tutorial-title').textContent = step.title;
      get('.nina-tutorial-description').textContent = step.description;
      get('.nina-tutorial-reading').scrollTop = 0;
      prev.disabled = index === 0 || !!step.disableBack;
      next.textContent = step.nextLabel || (index === steps.length - 1 ? '完了' : '次へ →');
      next.hidden = !!step.wait;
      controls.hidden = prev.disabled && next.hidden;
      action.hidden = !step.action;
      action.textContent = step.action?.label || '';

    }
    function layout() {
      if (!active || editing || document.querySelector('dialog[open]')) { setVisible(false); return; }
      if (!visible(target)) setTarget(resolve(steps[index]));
      if (!target) { setVisible(false); return; }

      const b = bounds(), r = target.getBoundingClientRect();
      const fixed = steps[index].fixed;
      // A footer target is always visible, but the bubble must stay above the whole footer.
      if (!fixed && (r.bottom < b.top || r.top > b.bottom)) { setVisible(false); return; }
      const above = Math.max(0, Math.min(r.top - gap, b.bottom) - b.top);
      const below = fixed ? 0 : Math.max(0, b.bottom - Math.max(r.bottom + gap, b.top));
      const maxRoom = Math.max(above, below);
      if (maxRoom < 138 || b.right - b.left < 180) { setVisible(false); return; }

      bubble.style.visibility = 'hidden';
      setVisible(true);
      bubble.style.width = Math.min(360, b.right - b.left) + 'px';
      bubble.style.maxHeight = 'none';
      const natural = bubble.offsetHeight;
      const useAbove = above >= natural || (below < natural && above >= below);
      const room = useAbove ? above : below;
      bubble.style.maxHeight = Math.floor(room) + 'px';
      const w = bubble.offsetWidth, h = bubble.offsetHeight;
      const center = (r.left + r.right) / 2;
      const left = Math.max(b.left, Math.min(center - w / 2, b.right - w));
      const top = useAbove ? Math.min(r.top - gap, b.bottom) - h : Math.max(r.bottom + gap, b.top);
      bubble.dataset.side = useAbove ? 'above' : 'below';
      bubble.style.left = Math.round(left) + 'px';
      bubble.style.top = Math.round(top) + 'px';
      bubble.style.setProperty('--nt-arrow', Math.max(18, Math.min(w - 18, center - left)) + 'px');
      bubble.style.visibility = '';
    }
    function schedule() {
      if (!active || raf) return;
      raf = requestAnimationFrame(() => { raf = 0; layout(); });
    }
    function reveal() {
      if (!target || steps[index].fixed) { layout(); return; }
      const b = bounds(), r = target.getBoundingClientRect();
      // Measure natural height, then scroll to create a clear gap on one side.
      bubble.style.visibility = 'hidden';
      setVisible(true);
      bubble.style.width = Math.min(360, b.right - b.left) + 'px';
      bubble.style.maxHeight = 'none';
      const h = bubble.offsetHeight;
      const available = b.bottom - b.top;
      const ideal = Math.min(h + gap, Math.max(0, available - Math.min(r.height, 70) - gap));
      const visibleNow = r.top >= b.top && r.bottom <= b.bottom;
      const fitsNow = (r.top - b.top >= h + gap || b.bottom - r.bottom >= h + gap);
      if (!visibleNow || !fitsNow) {
        // Prefer target below explanation, except when it is already near page start.
        const desiredTop = b.top + ideal;
        window.scrollBy({ top: Math.round(r.top - desiredTop), behavior: 'instant' });
      }
      bubble.style.visibility = '';
      layout();
      schedule();
    }
    function show(i, { tapped = null, scroll = true } = {}) {
      if (i < 0 || i >= steps.length) return;
      index = i; active = true; finished = false;
      launch.setAttribute('aria-pressed', 'true');
      const step = steps[i];
      if (!tapped && step.open) {
        const panel = document.querySelector(step.open);
        if (panel instanceof HTMLDetailsElement) panel.open = true;
      }
      if (tapped) context = tapped;
      setTarget(tapped || resolve(step));
      render();
      if (scroll) reveal(); else layout();
    }
    function end({ complete = false, focus = false } = {}) {
      const onEnd = config.onEnd;
      active = false; editing = false; finished = complete;
      setTarget(null); setVisible(false);
      launch.setAttribute('aria-pressed', 'false');
      if (config !== baseConfig) {
        config = baseConfig; steps = config.steps; index = 0; context = null;
        finished = false; hasOpened = false;
      }
      if (focus) launch.focus({ preventScroll: true });
      if (onEnd) onEnd({ complete });

    }
    function nearest() {
      if (window.scrollY < 30 || finished) return 0;
      const b = bounds(), middle = (b.top + b.bottom) / 2;
      let best = index, distance = Infinity;
      steps.forEach((step, i) => {
        if (step.fixed) return;
        const els = [...document.querySelectorAll(step.target)].filter(visible);
        for (const el of els) {
          const r = el.getBoundingClientRect();
          if (r.bottom < b.top || r.top > b.bottom) continue;
          const d = Math.abs((r.top + r.bottom) / 2 - middle);
          if (d < distance) { distance = d; best = i; }
        }
      });
      return best;
    }
    launch.addEventListener('click', () => {
      if (active && !bubble.hidden) { end({ focus: true }); return; }
      editing = false;
      const i = config.resumeIndex ? config.resumeIndex(index) : !hasOpened && window.scrollY < 30 ? 0 : nearest();
      hasOpened = true;
      show(i);
    });
    close.addEventListener('click', () => end({ focus: true }));
    action.addEventListener('click', () => steps[index].action?.run?.());
    if (config.completeEvent) document.addEventListener(config.completeEvent, () => { if (active) end({ complete: true }); });
    prev.addEventListener('click', () => { if (!steps[index].disableBack) show(index - 1); });
    next.addEventListener('click', () => {
      if (steps[index].wait) return;
      if (index === steps.length - 1) end({ complete: true, focus: true });
      else show(index + 1);
    });
    document.addEventListener('keydown', e => {
      if (active && e.key === 'Escape') end({ focus: bubble.contains(document.activeElement) });
    });
    document.addEventListener('click', e => {
      // Observe the real tap; never cancel it or dispatch any simulated form action.
      if (!active || config.followTaps === false || !(e.target instanceof Element) || bubble.contains(e.target) || launch.contains(e.target)) return;
      const hit = steps.map((step, i) => {
        const node = e.target.closest(step.tap ? step.target + ', ' + step.tap : step.target);
        return visible(node) ? { node, i } : null;
      }).filter(Boolean).sort((a, b) => a.node === b.node ? 0 : a.node.contains(b.node) ? 1 : -1)[0];
      if (hit) show(hit.i, { tapped: hit.node, scroll: false });
      schedule();
    }, true);
    const isTyping = el => el instanceof HTMLTextAreaElement && !el.readOnly ||
      el instanceof HTMLInputElement && !el.readOnly && !['button','checkbox','radio','range','submit','reset','file'].includes(el.type);
    document.addEventListener('focusin', e => {
      if (active && isTyping(e.target)) { editing = true; setVisible(false); }
    });
    document.addEventListener('focusout', e => {
      if (active && isTyping(e.target)) { editing = false; schedule(); }
    });
    // Reposition after native selects, dynamic rows, details, scroll, rotation, keyboard or footer resizing.
    document.addEventListener('change', schedule);
    document.addEventListener('toggle', schedule, true);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.visualViewport?.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('scroll', schedule);
    const observer = new MutationObserver(records => {
      if (active && records.some(r => !bubble.contains(r.target))) schedule();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(schedule);
      [config.topBoundary, config.bottomBoundary].filter(Boolean).forEach(s => {
        const el = document.querySelector(s);
        if (el) observer.observe(el);
      });
    }
    return {
      start: (i = 0) => show(i),
      stop: () => end(),
      isActive: () => active,
      getIndex: () => index,
      getMode: () => config.mode || 'basic',
      jump: i => { if (active) show(i); },
      refresh: () => { if (active) { render(); layout(); } },
      setMode: (mode, i = 0) => {
        // Keep one shared bubble/listener set when switching to a purpose-specific guide.
        setTarget(null); setVisible(false);
        config = { ...baseConfig, ...mode };
        steps = config.steps; context = null; editing = false;
        show(i);
      }
    };
  }
  window.NinaTutorial = { mount };
  if (window.NinaTutorialPage) window.NinaTutorial.controller = mount(window.NinaTutorialPage);
})();

