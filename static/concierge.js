(() => {
  const form = document.querySelector('.concierge-form');
  if (!form) return;
  const profile = form.querySelector('#concierge-profile');
  const need = form.querySelector('#concierge-need');
  const primary = form.querySelector('.concierge-primary');
  const secondary = form.querySelector('.concierge-secondary');
  const status = form.querySelector('[role="status"]');
  const outcome = document.getElementById('concierge-outcome');
  const services = {
    books: {
      title: 'Βιβλία και ΦΠΑ', path: '/ypiresies/vivlia-fpa/',
      action: 'Δείτε πώς οργανώνουμε τα βιβλία σας', guide: 0,
      outcome: 'Ξεχωρίζουμε τις εκκρεμότητες στα παραστατικά σας και σας ενημερώνουμε για τις υποβολές.'
    },
    insurance: {
      title: 'Ασφαλιστικές εισφορές', path: '/ypiresies/efka/',
      action: 'Δείτε πώς ελέγχουμε τις εισφορές σας', guide: 1,
      outcome: 'Κοιτάμε το ειδοποιητήριο που σας απασχολεί και ξεκαθαρίζουμε το επόμενο βήμα.'
    },
    payroll: {
      title: 'Μισθοδοσία και προσωπικό', path: '/ypiresies/misthodosia/',
      action: 'Δείτε τι αναλαμβάνουμε για τη μισθοδοσία', guide: 2,
      outcome: 'Μας ενημερώνετε για τις αλλαγές στην ομάδα σας. Παραλαμβάνετε τα εκκαθαριστικά και τη μηνιαία κατάσταση.'
    },
    income: {
      title: 'Φορολογική δήλωση', path: '/ypiresies/forologikes-diloseis/',
      action: 'Δείτε πώς ετοιμάζουμε τη δήλωσή σας', guide: 3,
      outcome: 'Συζητάμε όσα άλλαξαν στη χρονιά σας και σας εξηγούμε το αποτέλεσμα της εκκαθάρισης.'
    },
    advice: {
      title: 'Φορολογική συμβουλευτική', path: '/ypiresies/symvouleftiki/',
      action: 'Δείτε τι μπορούμε να εξετάσουμε μαζί', guide: 6,
      outcome: 'Φέρνετε την απόφαση που σας απασχολεί. Εξετάζουμε τα στοιχεία και τις διαθέσιμες επιλογές.'
    },
    transfer: {
      title: 'Αλλαγή λογιστή', path: '/allagi-logisti/',
      action: 'Δείτε πώς γίνεται η αλλαγή λογιστή', guide: 5,
      outcome: 'Ξεκινάμε από την επόμενη υποχρέωσή σας και συμφωνούμε ποιος αναλαμβάνει κάθε εκκρεμότητα.'
    },
    opening: {
      title: 'Έναρξη επιχείρησης', path: '/ypiresies/enarxi/',
      action: 'Δείτε τα βήματα για την έναρξή σας', guide: 4,
      outcome: 'Συζητάμε τη δραστηριότητά σας και συγκεντρώνουμε σε μία λίστα όσα χρειάζεστε για την έναρξη.'
    },
    prepare: {
      title: 'Πρώτη συνάντηση', path: '/odigos/?thema=4',
      action: 'Ετοιμάστε την πρώτη συνάντηση', guide: 4,
      outcome: 'Ξεκινήστε με τη λίστα για νέες επιχειρήσεις και προσαρμόστε τη στα έγγραφα που έχετε ήδη.'
    }
  };
  const choices = {
    freelancer: ['books', 'insurance', 'income', 'transfer'],
    company: ['payroll', 'books', 'advice', 'transfer'],
    individual: ['income', 'insurance', 'advice'],
    startup: ['opening', 'books', 'payroll', 'prepare']
  };
  const storageKey = 'pg-service-selection';

  function renderLinks(announce) {
    const selected = services[need.value];
    primary.href = selected.path;
    primary.firstElementChild.textContent = selected.action;
    outcome.textContent = selected.outcome;
    const isPayroll = need.value === 'payroll';
    secondary.href = isPayroll ? '/#ypothesi' : '/odigos/?thema=' + selected.guide + '#list-result';
    secondary.textContent = isPayroll ? 'Είναι η πρώτη σας πρόσληψη;' : 'Η λίστα για την πρώτη συνάντηση';
    if (announce) status.textContent = selected.title + '. ' + selected.outcome;
  }

  function updateOptions(initialNeed) {
    const keys = choices[profile.value];
    need.replaceChildren(...keys.map(key => new Option(services[key].title, key)));
    if (keys.includes(initialNeed)) need.value = initialNeed;
  }

  function remember() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({profile: profile.value, need: need.value}));
    } catch {
      // The chooser also works when the browser disables storage.
    }
  }
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(storageKey));
  } catch {
    // Ignore invalid values left by older sessions or unavailable storage.
  }
  if (saved && Object.hasOwn(choices, saved.profile)) profile.value = saved.profile;
  updateOptions(saved?.need);
  renderLinks(false);

  profile.addEventListener('change', () => {
    updateOptions();
    renderLinks(true);
    remember();
  });
  need.addEventListener('change', () => {
    renderLinks(true);
    remember();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    primary.click();
  });
})();
