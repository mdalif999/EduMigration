// Small page behaviour: slider pause, appointment form, mobile menu.

// Sliders wait while the visitor is pointing at, touching or using a card
function isSliderInUse(stageId) {
  const stage = document.getElementById(stageId);
  return Boolean(stage && stage.matches(':hover, :focus-within'));
}

// Appointment form stays closed until asked for
const applySection = document.getElementById('apply');
function openAppointmentForm() {
  applySection?.classList.add('appt-open');
}
function closeAppointmentForm() {
  applySection?.classList.remove('appt-open');
}
document.getElementById('appointment-open-btn')?.addEventListener('click', () => {
  openAppointmentForm();
  document.getElementById('assessment-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
document.getElementById('appointment-close-btn')?.addEventListener('click', closeAppointmentForm);

// Close the form once the visitor has scrolled away from the section
if (applySection) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) closeAppointmentForm();
  }).observe(applySection);
}

// Any "Book Appointment" link elsewhere on the site opens the form too
const goTo = window.navigateTo;
window.navigateTo = function (view, sectionId) {
  if (sectionId === 'apply') openAppointmentForm();
  return goTo.apply(this, arguments);
};

// Mobile menu closes on an outside tap, page scroll or Escape
(function () {
  const drawer = document.getElementById('mobile-menu-drawer');
  if (!drawer) return;
  drawer.classList.add('overflow-y-auto', 'overscroll-contain');
  drawer.style.maxHeight = 'calc(100vh - 90px)';

  let openedAt = 0;
  const isOpen = () => !drawer.classList.contains('hidden');
  const close = () => drawer.classList.add('hidden');

  new MutationObserver(() => { if (isOpen()) openedAt = window.scrollY; })
    .observe(drawer, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('click', (e) => {
    if (isOpen() && !e.target.closest('#mobile-menu-drawer, [aria-label="Toggle Menu"]')) close();
  });
  window.addEventListener('scroll', () => {
    if (isOpen() && Math.abs(window.scrollY - openedAt) > 30) close();
  }, { passive: true });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
// Drag or swipe the story sliders: pull left for the next card, right for the previous one
[['ielts-stage', 'ielts-prev', 'ielts-next'], ['visa-stage', 'cf-prev', 'cf-next']].forEach(([stageId, prevId, nextId]) => {
  const stage = document.getElementById(stageId);
  if (!stage) return;
  stage.style.touchAction = 'pan-y'; // up/down still scrolls the page
  let startX = null;
  let dragged = false;
  stage.addEventListener('dragstart', (e) => e.preventDefault());
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; dragged = false; });
  const STEP = 80; // px of dragging for one card; lower = faster
  window.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    while (Math.abs(e.clientX - startX) >= STEP) {
      const dir = Math.sign(e.clientX - startX);
      document.getElementById(dir < 0 ? nextId : prevId)?.click();
      startX += dir * STEP;
      dragged = true;
    }
  });
  const stop = () => {
    startX = null;
    setTimeout(() => { dragged = false; }, 0);
  };
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
  // A drag must not also count as a click on the card
  stage.addEventListener('click', (e) => {
    if (dragged) { e.stopPropagation(); e.preventDefault(); }
  }, true);
});
