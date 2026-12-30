(() => {
  const renderTickets = (selectedRef = '') => {
    const root = document.getElementById('ct-tickets-root');
    if (!root) return;

    const list = CongoTrip.getTickets();
    if (!list.length) {
      root.innerHTML = `
        <div class="ct-empty">
          <h3>Aucun billet enregistré</h3>
          <p>Réserve un trajet en avion ou en bus pour générer ton billet électronique et le retrouver ici.</p>
          <a class="ct-btn ct-btn--primary" href="reserver.html">Réserver un trajet</a>
        </div>`;
      return;
    }

    if (selectedRef) {
      const ticket = list.find((item) => item.ref === selectedRef);
      if (ticket) {
        root.innerHTML = `
          <div style="margin-bottom:20px" class="no-print">
            <button type="button" class="ct-btn ct-btn--outline" id="ct-back-list">← Tous mes billets</button>
          </div>
          ${CongoTrip.ticketMarkup(ticket)}`;
        document.getElementById('ct-back-list')?.addEventListener('click', () => renderTickets(''));
        root.querySelector('[data-print-ticket]')?.addEventListener('click', () => window.print());
        return;
      }
    }

    root.innerHTML = `<div class="ct-tickets-list">${list.map((ticket) => `
      <article class="ct-ticket-row">
        <div>
          <div class="ct-meta tabular">
            <span class="mono">${CongoTrip.escapeHtml(ticket.ref)}</span>
            <span aria-hidden="true">·</span>
            <span>${CongoTrip.escapeHtml(ticket.companyName)}</span>
            <span aria-hidden="true">·</span>
            <span>${ticket.mode === 'avion' ? 'Avion' : 'Bus'}</span>
            <span aria-hidden="true">·</span>
            <span>${CongoTrip.escapeHtml(ticket.travelDate)} à ${CongoTrip.escapeHtml(ticket.departureTime)}</span>
          </div>
          <h3>${CongoTrip.escapeHtml(ticket.originName)} (${CongoTrip.escapeHtml(ticket.originCode)}) → ${CongoTrip.escapeHtml(ticket.destName)} (${CongoTrip.escapeHtml(ticket.destCode)})</h3>
          <p style="font-size:13px;color:var(--muted);margin-top:4px">${CongoTrip.escapeHtml(ticket.firstName)} ${CongoTrip.escapeHtml(ticket.lastName)} · ${ticket.passengers} pers. · ${CongoTrip.escapeHtml(ticket.travelClass)}</p>
          <p style="margin-top:8px;font-weight:700;color:var(--navy)" class="tabular">${CongoTrip.formatFCFA(ticket.total)}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <button type="button" class="ct-btn ct-btn--primary" data-view-ref="${CongoTrip.escapeHtml(ticket.ref)}">Afficher le billet</button>
          <button type="button" class="ct-btn ct-btn--danger" data-del-ref="${CongoTrip.escapeHtml(ticket.ref)}">Supprimer</button>
        </div>
      </article>`).join('')}</div>`;

    root.querySelectorAll('[data-view-ref]').forEach((btn) => {
      btn.addEventListener('click', () => renderTickets(btn.dataset.viewRef));
    });

    root.querySelectorAll('[data-del-ref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.confirming === '1') {
          CongoTrip.removeTicket(btn.dataset.delRef);
          renderTickets('');
          return;
        }
        btn.dataset.confirming = '1';
        btn.textContent = 'Confirmer';
        window.setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirming === '1') {
            btn.dataset.confirming = '0';
            btn.textContent = 'Supprimer';
          }
        }, 4000);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', () => renderTickets(''));
})();
