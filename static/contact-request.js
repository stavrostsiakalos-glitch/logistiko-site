(() => {
  const form = document.getElementById('callback-fields');
  const topic = document.getElementById('contact-topic');
  const name = document.getElementById('callback-name');
  const phone = document.getElementById('callback-phone');
  const time = document.getElementById('callback-time');
  const guide = document.getElementById('topic-guide');
  const prompt = document.getElementById('topic-prompt');
  const summary = document.getElementById('callback-summary');
  const initialPrompt = prompt.textContent;
  const deskPhone = document.getElementById('office-telephone');
  const number = deskPhone.dataset.officePhone.trim();

  if (number) {
    const link = document.createElement('a');
    link.href = 'tel:' + number.replace(/[^+\d]/g, '');
    link.textContent = number;
    deskPhone.replaceChildren(link);
  }

  function updateTopic() {
    const option = topic.selectedOptions[0];
    prompt.textContent = option.dataset.note || initialPrompt;
    guide.href = option.dataset.guide ? '/odigos/?thema=' + option.dataset.guide : '/odigos/';
  }

  const initialTopic = new URL(location.href).searchParams.get('thema');
  if (Array.from(topic.options).some(option => option.value === initialTopic)) topic.value = initialTopic;
  updateTopic();
  topic.addEventListener('change', () => {
    const url = new URL(location.href);
    if (topic.value) url.searchParams.set('thema', topic.value);
    else url.searchParams.delete('thema');
    history.replaceState(history.state, '', url);
    updateTopic();
  });

  for (const field of [name, phone, time]) {
    field.addEventListener('input', () => field.setCustomValidity(''));
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? '' : 'Συμπληρώστε το όνομά σας.');
    const digits = phone.value.replace(/\D/g, '');
    const looksLikePhone = /^\+?[\d\s().-]+$/.test(phone.value.trim()) && digits.length >= 7 && digits.length <= 15;
    phone.setCustomValidity(looksLikePhone ? '' : 'Συμπληρώστε τον αριθμό τηλεφώνου μαζί με τον κωδικό χώρας, αν χρειάζεται.');
    time.setCustomValidity(time.value.trim() ? '' : 'Σημειώστε πότε σας βολεύει να μιλήσουμε.');
    if (!form.reportValidity()) return;

    document.getElementById('summary-topic').textContent = topic.selectedOptions[0].text;
    document.getElementById('summary-name').textContent = name.value.trim();
    document.getElementById('summary-phone').textContent = phone.value.trim();
    document.getElementById('summary-time').textContent = time.value.trim();
    form.hidden = true;
    summary.hidden = false;
    document.getElementById('callback-summary-title').focus();
  });

  document.getElementById('callback-edit').addEventListener('click', () => {
    summary.hidden = true;
    form.hidden = false;
    topic.focus();
  });

  form.hidden = false;
  document.getElementById('open-callback').hidden = false;
})();
