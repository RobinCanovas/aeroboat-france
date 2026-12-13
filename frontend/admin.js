// Espace membres : tout fonctionne sans JavaScript ; ce script n'ajoute que du confort.
import './css/admin.css';

// Évite les doubles envois : désactive le bouton principal après le premier envoi valide.
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || form.method.toLowerCase() !== 'post') {
    return;
  }
  const submitter = event.submitter;
  if (submitter instanceof HTMLButtonElement && submitter.classList.contains('btn-primary')) {
    // Différé d'un tick : le bouton doit encore être « actif » au moment de l'envoi.
    window.setTimeout(() => {
      submitter.disabled = true;
    }, 0);
  }
});

// Menu défilant sur téléphone : amène la rubrique courante dans la partie visible.
const current = document.querySelector('.admin-nav [aria-current="page"]');
const strip = current?.closest('ul');
if (current && strip && strip.scrollWidth > strip.clientWidth) {
  const offset = current.getBoundingClientRect().left - strip.getBoundingClientRect().left;
  strip.scrollLeft += offset - (strip.clientWidth - current.offsetWidth) / 2;
}

// Le lien « Aller au contenu » déplace réellement le focus vers <main>.
document.querySelector('.skip-link')?.addEventListener('click', () => {
  document.getElementById('contenu')?.focus();
});
