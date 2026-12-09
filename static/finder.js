(() => {
  const opener = document.querySelector('[data-finder]');
  if (!opener || !window.HTMLDialogElement) return;
  const pages = [
    ['Αλλαγή λογιστή','Συνεργασία','/allagi-logisti/','μεταφορά μεταβαση αλλαγη συνεργασια'],
    ['Μισθοδοσία & ΕΡΓΑΝΗ','Υπηρεσία','/ypiresies/misthodosia/','μισθοδοσια προσωπικο εργαζομενοι προσληψη αδειες misthodosia ergani'],
    ['Υπολογισμός ΦΠΑ','Εργαλείο','/ergaleia/','αριθμομηχανη τελικη καθαρη αξια calculator fpa vat'],
    ['Οδηγός πρώτης συνάντησης','Εργαλείο','/odigos/','εγγραφα δικαιολογητικα λιστα προετοιμασια'],
    ['Έναρξη επιχείρησης','Υπηρεσία','/ypiresies/enarxi/','νεα εταιρεια ιδρυση αυτοαπασχοληση enarxi'],
    ['Βιβλία & ΦΠΑ','Υπηρεσία','/ypiresies/vivlia-fpa/','παραστατικα τιμολογια mydata fpa vat διαβιβαση'],
    ['Φορολογικές δηλώσεις','Υπηρεσία','/ypiresies/forologikes-diloseis/','ιδιωτης δηλωση ε1 ε2 ε3 e1 e2 e3 εισοδημα'],
    ['Ασφαλιστικά & ΕΦΚΑ','Υπηρεσία','/ypiresies/efka/','εισφορες ειδοποιητηριο ασφαλιση efka'],
    ['Φορολογική συμβουλευτική','Υπηρεσία','/ypiresies/symvouleftiki/','συμβουλες ακινητο επενδυση'],
    ['Προθεσμίες','Εργαλείο','/prothesmies/','προθεσμια ημερολογιο ποτε ληγει υποχρεωση ΑΑΔΕ'],
    ['Το γραφείο','Γραφείο','/grafeio/','παναγιωτης γεωργιτσος διαδικασια'],
    ['Επικοινωνία','Γραφείο','/epikoinonia/','τηλεφωνο ραντεβου διευθυνση email επικοινωνια'],
    ['Όλες οι υπηρεσίες','Ευρετήριο','/ypiresies/','καταλογος']
  ];
  const normal = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('el').replace(/ς/g,'σ');
  const sheet = document.createElement('dialog');
  sheet.id = 'pg-finder'; sheet.setAttribute('aria-labelledby','pg-find-title');
  sheet.innerHTML = '<div class="finder-head"><h2 id="pg-find-title">Τι ψάχνετε;</h2><button type="button" class="finder-close" aria-label="Κλείσιμο αναζήτησης">×</button></div><label class="finder-field"><span class="finder-lens" aria-hidden="true"></span><input type="search" autocomplete="off" placeholder="π.χ. μισθοδοσία, Ε1, ΦΠΑ" aria-label="Αναζήτηση στο γραφείο"></label><div class="finder-results"><ul></ul></div><span class="finder-status" role="status"></span>';
  document.body.append(sheet);
  const input = sheet.querySelector('input'), list = sheet.querySelector('ul'), status = sheet.querySelector('[role=status]');
  let previous;
  function render() {
    const words = normal(input.value).trim().split(/\s+/).filter(Boolean);
    const result = words.length ? pages.filter(([name,category,,tags]) => words.every(word=>normal([name,category,tags].join(' ')).includes(word))) : pages.slice(0,5);
    list.replaceChildren(...result.map(([name,category,path]) => {
      const row=document.createElement('li'), link=document.createElement('a'), label=document.createElement('strong'), type=document.createElement('small');
      link.href=path; label.textContent=name; type.textContent=category; link.append(label,type); row.append(link); return row;
    }));
    status.classList.toggle('empty',!result.length);
    status.textContent = result.length ? result.length+' αποτελέσματα' : 'Δεν βρέθηκε σελίδα. Δοκιμάστε ένα θέμα όπως «ΦΠΑ».';
  }
  function open() {
    if (document.querySelector('dialog[open]')) return;
    previous=document.activeElement; input.value='';render();sheet.showModal();input.focus();
  }
  opener.addEventListener('click',open);
  sheet.querySelector('.finder-close').addEventListener('click',()=>sheet.close());
  sheet.addEventListener('close',()=>{if(previous?.isConnected)previous.focus({preventScroll:true})});
  sheet.addEventListener('click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()});
  input.addEventListener('input',render);
  sheet.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sheet.close();return}
    const items=[...list.querySelectorAll('a')];
    if(e.key==='Enter' && document.activeElement===input && items.length){e.preventDefault();items[0].click();return}
    if(!['ArrowDown','ArrowUp'].includes(e.key)||!items.length)return;
    e.preventDefault(); const idx=items.indexOf(document.activeElement);
    if(e.key==='ArrowUp' && idx===0){input.focus();return}
    const next=idx<0?(e.key==='ArrowDown'?0:items.length-1):(idx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
    items[next].focus();
  });
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'&&(!document.querySelector('dialog[open]')||sheet.open)){e.preventDefault();if(sheet.open)sheet.close();else open()}});
})();
