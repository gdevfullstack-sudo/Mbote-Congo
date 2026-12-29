(() => {
  document.addEventListener('DOMContentLoaded', () => {
    MboteApp.$$('.accordion-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const accordion = trigger.closest('.accordion');
        const open = accordion.classList.toggle('is-open');
        const panel = document.getElementById(trigger.getAttribute('aria-controls'));
        trigger.setAttribute('aria-expanded', String(open));
        if (panel) panel.hidden = !open;
      });
    });
  });
})();
