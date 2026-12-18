/* Original functional prototype for the public lab. No production data, services or storage keys. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const data = NinaLabSamples.products;
  const money = value => value.toLocaleString('ja-JP');
  const memberKey = 'ninaLabTutorialMembersV1';
  const safeText = value => String(value ?? '').replace(/[\r\n]/g, ' ').trim();
  let members = [];
  try {
    const stored = JSON.parse(localStorage.getItem(memberKey) || '[]');
    if (Array.isArray(stored)) members = stored.filter(m => typeof m?.code === 'string' && typeof m?.name === 'string');
  } catch (_) { /* Session remains usable even if storage is unavailable. */ }
  const boxes = () => all('.position-box', $('positions_container'));
  let seq = 0;
  const memberValue = box => ({
    code: safeText(one('.lab-member-code', box).value),
    name: safeText(one('.lab-member-name', box).value),
    position: one('.lab-position', box).value === 'other' ? safeText(one('.lab-custom-position', box).value) : one('.lab-position', box).value
  });

  function refreshMemberMenu(box) {
    const menu = one('.pos-select', box);
    const saved = memberValue(box);
    menu.replaceChildren(new Option('会員を選択してください', ''), new Option('＋ 新しい会員情報を直接入力', 'manual'));
    for (const member of members) menu.append(new Option(member.code + ' ' + member.name, member.code));
    menu.value = members.some(m => m.code === saved.code && m.name === saved.name) ? saved.code : saved.code || saved.name ? 'manual' : '';
  }
  function persistMembers() {
    try { localStorage.setItem(memberKey, JSON.stringify(members)); }
    catch (_) { alert('ブラウザに保存できませんでした。この画面内では選択できます。'); }
  }
  function renderMembers() {
    const list = $('lineSavedMembers');
    list.replaceChildren();
    for (const member of members) {
      const entry = document.createElement('div');
      entry.className = 'lab-saved-member';
      const label = document.createElement('span');
      label.textContent = member.name + '（' + member.code + '）';
      const remove = document.createElement('button');
      remove.className = 'sub-btn'; remove.type = 'button'; remove.textContent = '削除';
      remove.addEventListener('click', () => {
        if (!confirm(member.name + ' のlab登録を削除しますか？')) return;
        members = members.filter(m => m.code !== member.code);
        persistMembers(); renderMembers();
      });
      entry.append(label, remove); list.append(entry);
    }
    boxes().forEach(refreshMemberMenu);
  }
  one('.line-save-member-button').addEventListener('click', () => {
    const code = safeText($('lineRegMemberCode').value), name = safeText($('lineRegMemberName').value);
    if (!/^\d{1,12}$/.test(code) || !name) { alert('会員番号（数字）と氏名を入力してください。'); return; }
    members = [...members.filter(m => m.code !== code), { code, name }];
    persistMembers(); $('lineRegMemberCode').value = ''; $('lineRegMemberName').value = ''; renderMembers();
  });
  function newItem(box, item = {}) {
    const row = document.createElement('div');
    row.className = 'item-row';
    const product = document.createElement('select');
    product.className = 'item-select'; product.setAttribute('aria-label', '購入商品');
    product.append(new Option('商品を選択', ''));
    data.forEach(p => product.append(new Option(p.name, p.name)));
    product.value = item.name || '';
    const quantity = document.createElement('select');
    quantity.className = 'item-qty'; quantity.setAttribute('aria-label', '数量');
    for (let i = 1; i <= 40; i++) quantity.append(new Option(String(i), String(i)));
    quantity.value = String(Math.max(1, Math.min(40, Number(item.qty) || 1)));
    const qtyGroup = document.createElement('div'); qtyGroup.className = 'item-qty-container';
    qtyGroup.append(quantity, ' 個');
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'btn-danger btn-del-item'; remove.textContent = '×'; remove.setAttribute('aria-label', 'この商品を削除');
    remove.addEventListener('click', () => {
      if (all('.item-row', box).length === 1) { product.value = ''; quantity.value = '1'; }
      else row.remove();
      update();
    });
    row.append(product, qtyGroup, remove);
    one('.lab-items', box).append(row);
    return row;
  }
  function addPosition(initial = {}) {
    const id = ++seq;
    const box = document.createElement('section');
    box.className = 'position-box'; box.dataset.positionId = String(id);
    box.innerHTML = `
      <div class="pos-header"><strong class="pos-title"></strong><button type="button" class="btn-danger lab-position-remove" aria-label="このポジションを削除">削除</button></div>
      <div class="line-member-select-row">
        <div class="form-group line-member-picker"><label for="lab-member-${id}">会員の選択</label><select class="pos-select" id="lab-member-${id}"></select></div>
        <div class="form-group fg-num"><label for="lab-position-${id}">ポジション</label><select class="lab-position" id="lab-position-${id}"></select></div>
      </div>
      <div class="form-group" data-custom-position hidden><label for="lab-custom-${id}">その他のポジション</label><input class="lab-custom-position" id="lab-custom-${id}" inputmode="numeric" placeholder="例：11"></div>
      <div class="lab-position-member">
        <div class="form-group"><label for="lab-code-${id}">会員番号</label><input type="text" inputmode="numeric" class="lab-member-code" id="lab-code-${id}" placeholder="例：1234567"></div>
        <div class="form-group"><label for="lab-name-${id}">会員名</label><input type="text" class="lab-member-name" id="lab-name-${id}" placeholder="例：山田 太郎"></div>
      </div>
      <div class="form-group mt-10"><label>購入商品</label><div class="lab-items"></div><button type="button" class="sub-btn mt-8 lab-add-item">+ 商品を追加</button></div>
      <div class="pos-subtotal">小計: 0点 0円 (0pt)</div>`;
    const pos = one('.lab-position', box);
    for (let i = 0; i <= 10; i++) { const n = String(i).padStart(2, '0'); pos.append(new Option(n, n)); }
    pos.append(new Option('その他', 'other'));
    pos.value = [...pos.options].some(o => o.value === initial.position) ? initial.position : initial.position ? 'other' : '00';
    one('.lab-custom-position', box).value = pos.value === 'other' ? initial.position : '';
    one('[data-custom-position]', box).hidden = pos.value !== 'other';
    pos.addEventListener('change', () => { one('[data-custom-position]', box).hidden = pos.value !== 'other'; });
    one('.lab-member-code', box).value = initial.code || '';
    one('.lab-member-name', box).value = initial.name || '';
    refreshMemberMenu(box);
    one('.pos-select', box).addEventListener('change', e => {
      const selected = members.find(m => m.code === e.target.value);
      one('.lab-member-code', box).value = selected?.code || '';
      one('.lab-member-name', box).value = selected?.name || '';
    });
    for (const field of all('.lab-member-code, .lab-member-name', box)) field.addEventListener('input', () => { one('.pos-select', box).value = 'manual'; });
    one('.lab-add-item', box).addEventListener('click', () => { newItem(box); update(); });
    one('.lab-position-remove', box).addEventListener('click', () => {
      if (boxes().length === 1) return;
      box.remove(); renumber(); update();
    });
    $('positions_container').append(box);
    const items = initial.items?.length ? initial.items : [{}];
    items.forEach(item => newItem(box, item));
    renumber(); update();
    return box;
  }
  function renumber() {
    const list = boxes();
    list.forEach((box, i) => {
      one('.pos-title', box).textContent = 'ポジション #' + (i + 1);
      one('.lab-position-remove', box).hidden = list.length === 1;
    });
  }
  $('lab-add-position').addEventListener('click', () => addPosition());

  const shipping = [['ship_name','宛名'],['ship_zip','郵便番号'],['ship_address','住所'],['ship_tel','電話番号'],['ship_note','備考']];
  const fields = [['payment_method','決済'],['pw_code','検証用PW'],['nina_point','ポイントNiNA'],['receipt_name','領収書'], ...shipping];
  function payment() {
    const card = $('payment_method').value === 'ニナファームカード';
    const credit = $('payment_method').value === 'クレジットカード';
    $('pw_container').hidden = !card && !credit;
    $('group_nina_point').hidden = !card;
    if (!card && !credit) $('pw_code').value = '';
    if (!card) $('nina_point').value = '';
  }
  $('ship_zip').addEventListener('input', () => {
    if ($('ship_zip').value.replace(/-/g, '') === '1000001') $('ship_address').value = '東京都千代田区千代田';
  });
  $('payment_method').addEventListener('change', payment);
  function orderFor(box) {
    const items = all('.item-row', box).map(row => ({
      product: data.find(p => p.name === one('.item-select', row).value),
      qty: Number(one('.item-qty', row).value)
    })).filter(x => x.product);
    const total = items.reduce((t, { product, qty }) => ({
      count: t.count + qty, price: t.price + product.price * qty, points: t.points + product.points * qty
    }), { count: 0, price: 0, points: 0 });
    return { ...memberValue(box), items, total };
  }
  function update() {
    const orders = boxes().map(box => {
      const order = orderFor(box), t = order.total;
      one('.pos-subtotal', box).textContent = '小計: ' + t.count + '点 ' + money(t.price) + '円 (' + money(t.points) + 'pt)';
      return order;
    });
    const sum = orders.reduce((a, o) => ({ count: a.count + o.total.count, price: a.price + o.total.price, points: a.points + o.total.points }), { count:0, price:0, points:0 });
    $('total_summary_text').textContent = '総合計　' + sum.count + '点　￥' + money(sum.price) + '（' + money(sum.points) + 'PT）';
    const lines = ['【lab検証用・送信不可】', $('target_month').value + ' 注文分'];
    fields.forEach(([id, label]) => { const value = safeText($(id).value); if (value) lines.push(label + '：' + value); });
    orders.forEach((o, i) => {
      lines.push('', '■ ポジション ' + (i + 1), '会員番号：' + o.code, 'ポジション：' + o.position, '会員名：' + o.name);
      o.items.forEach(({ product, qty }) => lines.push('・' + product.name + ' × ' + qty + '　' + money(product.price * qty) + '円／' + money(product.points * qty) + 'pt'));
      lines.push('小計：' + o.total.count + '点　' + money(o.total.price) + '円／' + money(o.total.points) + 'pt');
    });
    lines.push('', $('total_summary_text').textContent);
    $('output_text').value = lines.join('\n');
  }
  one('main').addEventListener('input', update);
  one('main').addEventListener('change', update);

  // Restore only the explicitly labeled lab format; production order text is not accepted.
  one('.line-restore-content button').addEventListener('click', () => {
    const lines = $('import_text_input').value.trim().split(/\r?\n/);
    if (lines[0] !== '【lab検証用・送信不可】') { alert('このlabで作成した検証用の注文テキストを貼り付けてください。'); return; }
    const month = lines[1]?.replace(' 注文分','');
    if (![...$('target_month').options].some(o => o.value === month)) { alert('処理月度を確認してください。'); return; }
    const info = new Map(), orders = [];
    let position = null;
    for (const line of lines.slice(2)) {
      if (/^■ ポジション \d+$/.test(line)) { position = { code:'', position:'00', name:'', items:[] }; orders.push(position); continue; }
      if (line.startsWith('・')) {
        const match = /^・(.+?) × (\d+)　/.exec(line);
        if (!position || !match || !data.some(p => p.name === match[1]) || Number(match[2]) < 1 || Number(match[2]) > 40) { alert('商品データを確認してください。'); return; }
        position.items.push({ name:match[1], qty:Number(match[2]) }); continue;
      }
      const sep = line.indexOf('：');
      if (sep < 0) continue;
      const label = line.slice(0, sep), value = line.slice(sep + 1);
      if (!position) info.set(label, value);
      else if (label === '会員番号') position.code = value;
      else if (label === 'ポジション') position.position = value;
      else if (label === '会員名') position.name = value;
    }
    if (!orders.length || orders.length > 20 || orders.some(o => o.items.length > 80)) { alert('ポジションの内容を確認してください。'); return; }
    if (!confirm('現在の入力を、検証用の注文テキストで置き換えますか？')) return;
    $('target_month').value = month;
    fields.forEach(([id, label]) => { $(id).value = info.get(label) ?? (id === 'payment_method' ? '現金' : ''); });
    if (!$('payment_method').value) $('payment_method').value = '現金';
    payment();
    $('positions_container').replaceChildren(); orders.forEach(o => addPosition(o)); update();
    alert('入力内容を復元しました。');
  });

  // This format is documented by the public lab transfer demonstration.
  // Only transfer example product data between lab pages, never member or checkout data.
  const setTransferText = raw => {
    $('transferPaste').value = raw;
    $('transferPaste').dispatchEvent(new Event('input', {bubbles:true}));
  };
  $('transferSample').addEventListener('click', () => {
    setTransferText(NinaLabSamples.encode([{label:'注文（例）',items:[{name:'OX-288',qty:2}]}]));
  });
  const query = new URLSearchParams(location.search);
  if (query.get('guide') === 'transfer') {
    try {
      const payload = sessionStorage.getItem(NinaLabSamples.handoffKey);
      if (payload) {
        NinaLabSamples.parse(payload);
        $('transferFromCalc').hidden = false;
        $('transferFromCalc').addEventListener('click', () => setTransferText(payload));
        sessionStorage.removeItem(NinaLabSamples.handoffKey);
      }
    } catch (_) { /* Normal long-press paste remains available. */ }
  }
  $('transferImport').addEventListener('click', () => {
    const output = $('transferOptions'), raw = $('transferPaste').value.trim();
    output.replaceChildren();
    try {
      const parsed = NinaLabSamples.parse(raw);
      const label = document.createElement('label'); label.textContent = '取り込み先の注文ポジション';
      const targets = document.createElement('select'); targets.className = 'nina-transfer-target';
      const assigned = new Map(), buttons = [];
      function refresh(selected = targets.value) {
        targets.replaceChildren();
        boxes().forEach((box,i) => targets.append(new Option('ポジション #' + (i+1), box.dataset.positionId)));
        targets.append(new Option('＋ 新しいポジションを追加', 'new'));
        if ([...targets.options].some(o=>o.value===selected)) targets.value = selected;
      }
      function updateButtons() {
        buttons.forEach((button,i) => {
          const base = safeText(parsed.groups[i].label || '注文');
          const actual = boxes().findIndex(b=>b.dataset.positionId===assigned.get(i));
          button.textContent = actual >= 0 ? base + ' → ポジション #' + (actual+1) + ' に取り込み済み ✓' : base + ' を取り込む';
          button.classList.toggle('transfer-assigned',actual>=0);
        });
      }
      refresh(); label.append(targets); output.append(label);
      parsed.groups.forEach((group,groupIndex) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'sub-btn';
        button.dataset.transferGroup = String(groupIndex); buttons.push(button);
        button.textContent = safeText(group.label || '注文') + ' を取り込む';
        button.addEventListener('click', () => {
          let box = boxes().find(b => b.dataset.positionId === targets.value);
          if (!box) { box = addPosition({items:group.items}); refresh(box.dataset.positionId); }
          else {
            if (orderFor(box).items.length && !confirm('このポジションの商品を置き換えますか？')) return;
            one('.lab-items',box).replaceChildren(); group.items.forEach(item => newItem(box,item)); update();
          }
          // A position can contain only the most recently applied group.
          for (const [i,id] of assigned) if (id === box.dataset.positionId) assigned.delete(i);
          assigned.set(groupIndex, box.dataset.positionId);
          updateButtons();
          const remaining = parsed.groups.map((g,i)=>({label:safeText(g.label || '注文'),index:i}))
            .filter(g=>!assigned.has(g.index) || !boxes().some(b=>b.dataset.positionId===assigned.get(g.index)));
          document.dispatchEvent(new CustomEvent('nina:transfer-applied',{detail:{
            groupIndex, count:parsed.groups.length, remaining, positionId:box.dataset.positionId
          }}));
        });
        output.append(button);
      });
      document.dispatchEvent(new CustomEvent('nina:transfer-parsed',{detail:{count:parsed.groups.length,labels:parsed.groups.map(g=>safeText(g.label||'注文'))}}));
    } catch (e) { const msg = document.createElement('p'); msg.textContent = e.message; msg.setAttribute('role','alert'); output.append(msg); }
  });
  one('.btn-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('output_text').value); }
    catch (_) { alert('コピーできませんでした。生成された注文テキストを選んで手動でコピーしてください。'); return; }
    document.dispatchEvent(new CustomEvent('nina:order-copied'));
    const dialog = document.createElement('dialog');
    dialog.className = 'lab-copy-dialog';
    dialog.innerHTML = '<strong>✓ コピーしました！</strong><p>検証用の注文テキストです。実際のLINEノートには送信しないでください。</p><form method="dialog"><button type="submit">閉じる</button></form>';
    document.body.append(dialog);
    if (typeof dialog.showModal === 'function') {
      dialog.addEventListener('close', () => dialog.remove(), {once:true}); dialog.showModal();
    } else { dialog.remove(); alert('コピーしました（検証用・送信不可）。'); }
  });

  const toggle = one('.app-menu-toggle'), menu = $('app-site-menu');
  toggle.addEventListener('click', () => { menu.hidden = !menu.hidden; toggle.setAttribute('aria-expanded', String(!menu.hidden)); });
  document.addEventListener('click', e => {
    if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) { menu.hidden = true; toggle.setAttribute('aria-expanded','false'); }
  });
  payment(); addPosition(); renderMembers();
})();
