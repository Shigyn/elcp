(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Avant / après : l'image finale est « passée au rouleau », bande par bande.
  document.querySelectorAll('.ba').forEach((ba) => {
    const n = +ba.dataset.bandes;
    const apres = ba.querySelector('.ba-apres');
    const avant = ba.querySelector('.ba-avant');
    const bandes = [];
    for (let i = 0; i < n; i++) {
      const b = document.createElement('div');
      b.className = 'bande' + (i % 2 ? ' monte' : '');
      b.setAttribute('aria-hidden', 'true');
      b.style.left = `${(i * 100) / n}%`;
      b.style.width = `calc(${100 / n}% + 1px)`;
      b.style.setProperty('--i', i);
      const peint = document.createElement('div');
      peint.className = 'peint';
      const img = apres.cloneNode();
      img.className = '';
      img.alt = '';
      peint.append(img);
      const rouleau = document.createElement('i');
      rouleau.className = 'rouleau';
      b.append(peint, rouleau);
      ba.append(b);
      bandes.push(b);
    }
    // La bande déborde d'1 px : l'image est calée sur la largeur réelle du cadre.
    const caler = () => {
      const l = ba.clientWidth;
      bandes.forEach((b, i) => {
        const im = b.querySelector('img');
        im.style.width = `${l}px`;
        im.style.left = `${(-i * l) / n}px`;
      });
    };
    new ResizeObserver(caler).observe(ba);
    caler();

    const fond = 'fond' in ba.dataset;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'ba-btn';
    if (!fond) ba.append(bouton);
    const regler = (peinte) => {
      ba.classList.toggle('peinte', peinte);
      bouton.textContent = peinte ? "Revoir l'avant" : "Voir l'après";
    };
    ba.classList.add('pret');
    regler(false);
    let touche = false;
    bouton.addEventListener('click', () => { touche = true; regler(!ba.classList.contains('peinte')); });

    const charge = (im) => (im.complete && im.naturalWidth ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r); im.addEventListener('error', r); }));
    new IntersectionObserver((es, o) => {
      if (!es.some((e) => e.isIntersecting)) return;
      o.disconnect();
      Promise.all([charge(avant), charge(apres)]).then(() => setTimeout(() => { if (!touche) regler(true); }, calme ? 0 : fond ? 350 : 900));
    }, { threshold: 0.35 }).observe(ba);
  });

  // Demande de devis en trois étapes, en haut et en bas de page.
  const premier = document.querySelector('.demande');
  const second = premier.cloneNode(true);
  document.querySelector('.devis-in').append(second);

  const brancher = (form) => {
    const etapes = [...form.querySelectorAll('.etape')];
    const avance = form.querySelector('.d-avance i');
    const suite = form.querySelector('.d-suite span');
    const precedent = form.querySelector('.d-retour');
    const retour = form.querySelector('.retour');
    let n = 1;
    const aller = (k, focus) => {
      n = k;
      etapes.forEach((e, i) => { e.hidden = i !== n - 1; });
      avance.style.width = `${(n * 100) / 3}%`;
      suite.textContent = n === 3 ? 'Être rappelé' : 'Continuer';
      precedent.hidden = n === 1;
      retour.textContent = '';
      if (focus) etapes[n - 1].querySelector('input').focus({ preventScroll: true });
    };
    // Au doigt ou à la souris, choisir un projet passe à la suite ; au clavier on valide soi-même.
    form.querySelectorAll('.tuiles label').forEach((l) => l.addEventListener('click', (ev) => {
      if (ev.target.tagName !== 'INPUT' && ev.detail > 0) setTimeout(() => { if (n === 1) aller(2); }, 260);
    }));
    precedent.addEventListener('click', () => aller(n - 1));
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (n === 1) {
        if (!form.elements.projet.value) { retour.textContent = 'Choisissez un type de projet.'; return; }
        aller(2, true);
        return;
      }
      if (n === 2) { aller(3, true); return; }
      const vide = ['nom', 'tel'].find((c) => !form.elements[c].value.trim());
      if (vide) {
        retour.textContent = vide === 'nom' ? 'Indiquez votre nom.' : 'Indiquez un numéro pour être rappelé.';
        form.elements[vide].focus();
        return;
      }
      form.reset();
      aller(1);
      retour.textContent = 'Aperçu du site : une fois en ligne, votre demande arrivera directement à Enzo.';
    });
    return aller;
  };
  brancher(premier);
  const allerBas = brancher(second);

  document.querySelectorAll('[data-projet]').forEach((a) => a.addEventListener('click', () => {
    second.querySelector(`input[value="${a.dataset.projet}"]`).checked = true;
    allerBas(2);
  }));
  document.querySelectorAll('[data-ville]').forEach((a) => a.addEventListener('click', () => {
    second.elements.commune.value = a.dataset.ville;
    allerBas(second.elements.projet.value ? 2 : 1);
  }));

  // La barre du bas s'efface quand un formulaire est à l'écran.
  const barre = document.querySelector('.barre');
  const vus = new Set();
  const oeil = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? vus.add(e.target) : vus.delete(e.target)));
    barre.classList.toggle('cachee', vus.size > 0);
  }, { threshold: 0.35 });
  oeil.observe(premier);
  oeil.observe(second);
})();
