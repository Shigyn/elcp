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

    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'ba-btn';
    ba.append(bouton);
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
      Promise.all([charge(avant), charge(apres)]).then(() => setTimeout(() => { if (!touche) regler(true); }, calme ? 0 : 900));
    }, { threshold: 0.35 }).observe(ba);
  });

  const form = document.getElementById('formulaire');
  document.querySelectorAll('[data-projet]').forEach((a) => a.addEventListener('click', () => {
    form.querySelector(`input[value="${a.dataset.projet}"]`).checked = true;
  }));

  const retour = form.querySelector('.retour');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const vide = ['nom', 'tel'].find((c) => !form.elements[c].value.trim());
    if (vide) {
      retour.textContent = vide === 'nom' ? 'Indiquez votre nom.' : 'Indiquez un numéro pour être rappelé.';
      form.elements[vide].focus();
      return;
    }
    retour.textContent = 'Aperçu du site : une fois en ligne, votre demande arrivera directement à Enzo.';
    form.reset();
  });

  // La barre du bas s'efface quand le formulaire est à l'écran.
  const barre = document.querySelector('.barre');
  new IntersectionObserver(([e]) => barre.classList.toggle('cachee', e.isIntersecting), { threshold: 0.1 }).observe(document.getElementById('devis'));
})();
