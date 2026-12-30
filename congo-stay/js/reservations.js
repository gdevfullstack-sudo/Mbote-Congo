(() => {
  const render = () => {
    const container = document.getElementById('cs-res-container');
    if (!container) return;

    const list = CongoStay.getReservations();
    if (!list.length) {
      container.innerHTML = `
        <div class="cs-empty">
          <h3>Aucune réservation enregistrée</h3>
          <p>Choisissez un hôtel, une auberge ou un lodge dans notre catalogue pour enregistrer une demande de séjour.</p>
          <a class="cs-btn cs-btn--primary" href="index.html#catalogue">Explorer les hébergements</a>
        </div>`;
      return;
    }

    container.innerHTML = `<div class="cs-res-list">${list.map((item) => `
      <article class="cs-res-item">
        <div>
          <div class="cs-meta tabular">
            <span>Réf. ${CongoStay.escapeHtml(item.ref)}</span>
            <span aria-hidden="true">·</span>
            <span>${CongoStay.escapeHtml(item.villeLabel)}</span>
            <span aria-hidden="true">·</span>
            <span>${item.nights} nuit${item.nights > 1 ? 's' : ''}</span>
            <span aria-hidden="true">·</span>
            <span>${item.guests} voyageur${item.guests > 1 ? 's' : ''}</span>
          </div>
          <h3>${CongoStay.escapeHtml(item.stayName)}</h3>
          <p class="cs-res-meta">${CongoStay.escapeHtml(item.roomName)} · Du ${CongoStay.escapeHtml(item.checkIn)} au ${CongoStay.escapeHtml(item.checkOut)}</p>
          <p class="cs-res-meta">${CongoStay.escapeHtml(item.guestName)} · ${CongoStay.escapeHtml(item.guestContact)}</p>
          <p style="margin-top:8px;font-weight:700" class="tabular">${CongoStay.formatFCFA(item.total)}</p>
        </div>
        <div class="cs-res-actions">
          <a class="cs-btn cs-btn--outline" href="logement.html?id=${encodeURIComponent(item.stayId)}">Voir le lieu</a>
          <button type="button" class="cs-btn cs-btn--danger" data-cancel-ref="${CongoStay.escapeHtml(item.ref)}">Annuler</button>
        </div>
      </article>`).join('')}</div>`;

    container.querySelectorAll('[data-cancel-ref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.confirming === '1') {
          CongoStay.removeReservation(btn.dataset.cancelRef);
          render();
          return;
        }
        btn.dataset.confirming = '1';
        btn.textContent = 'Confirmer';
        window.setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirming === '1') {
            btn.dataset.confirming = '0';
            btn.textContent = 'Annuler';
          }
        }, 4000);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', render);
})();
