const dialog = document.querySelector('dialog');
const dialogTitle = dialog.querySelector('strong');
const [museumImage, editionImage] = dialog.querySelectorAll('img');
const editionCaption = editionImage.previousElementSibling;
const labels = { poster: 'launch poster', relief: 'relief proof', original: 'museum original' };

for (const card of document.querySelectorAll('[data-work]')) {
  const slug = card.dataset.work;
  const name = card.querySelector('h2').textContent;
  const plate = card.querySelector('.plate');
  const status = card.querySelector('[role=status]');
  const controls = card.querySelector('.controls');
  const buttons = [...controls.querySelectorAll('[data-mode]')];
  const original = `fierce/source/${slug}.jpg`;
  const urls = { poster: plate.getAttribute('src'), relief: `fierce/${slug}-relief.svg`, original };
  let edition = 'poster';

  controls.addEventListener('click', async event => {
    const mode = event.target.dataset.mode;
    if (!mode) return;
    const next = new Image();
    status.hidden = true;
    next.src = urls[mode];
    for (const button of buttons) button.disabled = true;
    try {
      await next.decode();
      plate.width = next.naturalWidth;
      plate.height = next.naturalHeight;
      plate.src = next.src;
      plate.alt = `${name} — ${labels[mode]}`;
      if (mode !== 'original') edition = mode;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
      }
    } catch {
      status.textContent = "This proof could not load. Try its download link below.";
      status.hidden = false;
    } finally {
      for (const button of buttons) button.disabled = false;
    }
  });

  controls.querySelector('[data-compare]').addEventListener('click', () => {
    dialogTitle.textContent = `${name} / ${labels[edition]}`;
    museumImage.src = original;
    museumImage.alt = `${name} — ${labels.original}`;
    editionImage.src = urls[edition];
    editionImage.alt = `${name} — ${labels[edition]}`;
    editionCaption.textContent = labels[edition];
    dialog.showModal();
  });
  controls.hidden = false;
}
