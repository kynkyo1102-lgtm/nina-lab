(() => {
  const form = document.getElementById('transferChoices'), button = form.querySelector('button');
  const query = new URLSearchParams(location.search);
  const preferred = query.get('to');
  if (preferred === 'text' || preferred === 'bulk') form.querySelector('input[name="to"][value="' + preferred + '"]').checked = true;
  const update = () => {
    button.disabled = !form.checkValidity();
    button.textContent = new FormData(form).get('to') === 'bulk' ? '従来の使い方を見る →' : '操作しながら試す →';
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) return;
    const data = new FormData(form), to = data.get('to');
    const q = new URLSearchParams({from:data.get('from'),to});
    if (query.get('review') === '1') q.set('review','1');
    location.href = (to === 'text' ? 'lab-transfer-calc.html' : 'web-guide-transfer.html') + '?' + q;
  });
  update();
})();
