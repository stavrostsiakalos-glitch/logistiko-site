(() => {
  const form = document.querySelector('.concierge-form');
  if (!form) return;
  const profile = document.getElementById('concierge-profile');
  const need = document.getElementById('concierge-need');
  const services = {
    books: ['Βιβλία και ΦΠΑ', '/ypiresies/vivlia-fpa/'],
    insurance: ['Ασφαλιστικές εισφορές', '/ypiresies/efka/'],
    payroll: ['Μισθοδοσία και προσωπικό', '/ypiresies/misthodosia/'],
    income: ['Φορολογική δήλωση', '/ypiresies/forologikes-diloseis/'],
    advice: ['Φορολογική συμβουλευτική', '/ypiresies/symvouleftiki/'],
    transfer: ['Αλλαγή λογιστή', '/allagi-logisti/'],
    opening: ['Έναρξη επιχείρησης', '/ypiresies/enarxi/'],
    prepare: ['Πρώτη συνάντηση', '/odigos/']
  };
  const choices = {
    freelancer: ['books','insurance','income','transfer'],
    company: ['payroll','books','advice','transfer'],
    individual: ['income','insurance','advice'],
    startup: ['opening','books','payroll','prepare']
  };
  function update(announce) {
    const items = choices[profile.value] || choices.freelancer;
    need.replaceChildren(...items.map(key => new Option(...services[key])));
    if (announce) {
      form.querySelector('[role=status]').textContent = 'Διαθέσιμες επιλογές για το προφίλ σας: '+items.map(key=>services[key][0]).join(', ')+'.';
    }
  }
  profile.addEventListener('change', () => update(true));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const keys = choices[profile.value] || [];
    const selected = keys.find(key => services[key][1] === need.value);
    window.location.assign(selected ? services[selected][1] : '/ypiresies/');
  });
  update(false);
})();
