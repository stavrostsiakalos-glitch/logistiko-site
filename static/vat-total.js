(() => {
  const sheet = document.querySelector('.desk-ledger');
  const amount = sheet.querySelector('#net');
  const rate = sheet.querySelector('#rate');
  const direction = sheet.querySelector('#direction');
  const total = sheet.querySelector('#gross');
  const face = sheet.querySelector('.vat-face');
  const tax = sheet.querySelector('#tax');
  const euros = new Intl.NumberFormat('el-GR', {style: 'currency', currency: 'EUR'});
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let previous = '';
  let pending;

  function drawTotal(next) {
    if (previous === next) return;
    if (motion.matches && /\d/.test(previous) && /\d/.test(next)) {
      // Match digits by place value, even when a thousands separator appears or disappears.
      const digits = previous.replace(/\D/g, '');
      let position = digits.length - next.replace(/\D/g, '').length;
      const characters = Array.from(next, character => {
        if (!/\d/.test(character)) return character;
        const before = digits[position++] || '';
        if (before === character) return character;
        const slot = document.createElement('span');
        slot.className = 'vat-digit';
        slot.dataset.before = before;
        const incoming = document.createElement('span');
        incoming.textContent = character;
        slot.append(incoming);
        return slot;
      });
      face.replaceChildren(...characters);
    } else {
      face.textContent = next;
    }
    total.value = next;
    previous = next;
  }

  function calculate() {
    clearTimeout(pending);
    const reverse = direction.value === 'extract';
    sheet.querySelector('#amount-label').textContent = reverse ? 'Τελική αξία (€)' : 'Καθαρή αξία (€)';
    sheet.querySelector('#result-label').textContent = reverse ? 'Καθαρή αξία' : 'Τελικό ποσό';
    const valid = [amount, rate].every(field => Number.isFinite(field.valueAsNumber) && field.validity.valid);
    const cents = Math.round(amount.valueAsNumber * 100);
    const basisPoints = 10000 + Math.round(rate.valueAsNumber * 100);
    const result = Math.round(reverse ? cents * 10000 / basisPoints : cents * basisPoints / 10000);
    if (!valid || !Number.isSafeInteger(result) || !Number.isSafeInteger(cents)) {
      tax.textContent = '—';
      drawTotal('—');
      return;
    }
    tax.textContent = euros.format(Math.abs(result - cents) / 100);
    drawTotal(euros.format(result / 100));
  }

  sheet.querySelector('.inputs').addEventListener('input', () => {
    clearTimeout(pending);
    pending = setTimeout(calculate, 180);
  });
  direction.addEventListener('change', calculate);
  calculate();
  face.hidden = false;
})();
