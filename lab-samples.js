/* Only the public lab's example catalog and public transfer format. No production data. */
(() => {
  'use strict';
  const products = Object.freeze([
    Object.freeze({name:'OX-288', price:13800, points:10000}),
    Object.freeze({name:'OX-288 (ゼリータイプ)', price:14200, points:10000}),
    Object.freeze({name:'ボアソン', price:10800, points:10000})
  ]);
  const PREFIX = 'NINA_ORDER_TRANSFER_V1:';
  const KEY = 'ninaLabTransferPayloadV1';
  function parse(raw) {
    if (typeof raw !== 'string' || !raw.trim().startsWith(PREFIX)) throw Error('注文用データが見つかりません。');
    const parsed = JSON.parse(raw.trim().slice(PREFIX.length));
    if (parsed.version !== 1 || !Array.isArray(parsed.groups) || !parsed.groups.length || parsed.groups.length > 10) throw Error('注文用データの形式を確認してください。');
    for (const group of parsed.groups) {
      if (!Array.isArray(group?.items) || !group.items.length || group.items.length > 50 ||
          group.items.some(i => !products.some(p => p.name === i?.name) || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 40))
        throw Error('labの3商品・数量1〜40の範囲でお試しください。');
    }
    return parsed;
  }
  window.NinaLabSamples = Object.freeze({
    products, prefix:PREFIX, handoffKey:KEY, parse,
    encode(groups) { return PREFIX + JSON.stringify({version:1,groups}); }
  });
})();
