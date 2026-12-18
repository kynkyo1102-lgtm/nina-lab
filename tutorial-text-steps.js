/* Page configuration for text ordering. The original manual and this tutorial share the copy. */
(() => {
  'use strict';
  const original = window.guideSteps;
  const step = (n, target, extra = {}) => ({
    title: original[n][0], description: original[n][1], target, ...extra
  });
  window.NinaTutorialPage = {
    launcher: '[data-tutorial-launch]',
    topBoundary: '.app-header',
    bottomBoundary: '.footer-bar',
    completeEvent: 'nina:order-copied',
    steps: [
      step(0, '.line-restore-shortcut > summary', {
        tap: '.line-restore-shortcut textarea, .line-restore-shortcut button'
      }),
      step(1, '.member-summary'),
      step(2, '#lineRegMemberCode, #lineRegMemberName, .line-save-member-button', {
        open: '.member-details'
      }),
      step(3, '#ship_name, #ship_zip, #ship_address, #ship_tel, #ship_note'),
      step(4, '#payment_method, #pw_code, #nina_point, #receipt_name'),
      step(5, '#target_month'),
      {
        title: '計算した商品を取り込む',
        description: '計算サポートツールでコピーしたデータがあれば、ここを開いて貼り付け、取り込み先のポジションを選びます。直接入力する場合はそのまま次へ進めます。',
        target: '.nina-transfer-details > summary',
        tap: '.nina-transfer-details textarea, .nina-transfer-details button, .nina-transfer-target'
      },
      step(6, '.line-member-select-row', {
        tap: '.lab-member-code, .lab-member-name, .lab-custom-position',
        context: ['.position-box']
      }),
      step(7, '.item-select', { context: ['.item-row', '.position-box'] }),
      step(8, '.item-qty', { context: ['.item-row', '.position-box'] }),
      step(9, '#output_text'),
      step(10, '.btn-copy', {
        fixed: true,
        description: original[10][1] + (document.body.hasAttribute('data-lab-preview') ? ' ※labではコピーまで確認し、送信はしないでください。' : ' 注文回数に合わせてタイトル末尾に番号を付けてください。')
      })
    ]
  };
})();
