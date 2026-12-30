(() => {
  const STORAGE_KEY = 'congo_trip_tickets_v1';

  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const formatFCFA = (amount) => `${new Intl.NumberFormat('fr-FR').format(Math.round(Number(amount) || 0))} FCFA`;

  const loadData = async () => {
    if (window.location.protocol === 'file:' && window.CONGO_TRIP_DATA) {
      return window.CONGO_TRIP_DATA;
    }
    try {
      const response = await fetch('data/companies.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (window.CONGO_TRIP_DATA) return window.CONGO_TRIP_DATA;
      console.warn('CongoTrip: impossible de charger data/companies.json', error);
      return { cities: [], modes: [], companies: [] };
    }
  };

  const getTickets = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveTickets = (list) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {}
  };

  const addTicket = (ticket) => {
    const list = getTickets();
    list.unshift(ticket);
    saveTickets(list);
    updateTicketCount();
    return ticket;
  };

  const removeTicket = (ref) => {
    const next = getTickets().filter((item) => item.ref !== ref);
    saveTickets(next);
    updateTicketCount();
    return next;
  };

  const updateTicketCount = () => {
    const count = getTickets().length;
    document.querySelectorAll('[data-ticket-count]').forEach((el) => {
      el.textContent = count > 0 ? ` (${count})` : '';
    });
  };

  const stayCitySlug = (cityId) => {
    const allowed = new Set(['brazzaville', 'pointe-noire', 'oyo', 'ouesso']);
    return allowed.has(cityId) ? cityId : '';
  };

  const ticketMarkup = (ticket) => {
    const destStay = stayCitySlug(ticket.destId);
    const stayUrl = destStay ? `../congo-stay/index.html?ville=${encodeURIComponent(destStay)}#catalogue` : '../congo-stay/index.html';
    return `
      <article class="ct-ticket" aria-label="Billet électronique ${escapeHtml(ticket.ref)}">
        <div class="ct-ticket-top">
          <div class="ct-ticket-top-left">
            <div class="ct-ticket-logo-box">
              <img src="${escapeHtml(ticket.companyLogo)}" alt="Logo ${escapeHtml(ticket.companyName)}" referrerpolicy="no-referrer">
            </div>
            <div>
              <div class="ct-ticket-bon">Bon voyage !</div>
              <div class="ct-ticket-ref">${escapeHtml(ticket.companyName)} · ${ticket.mode === 'avion' ? 'Vol intérieur' : 'Autocar interurbain'}</div>
            </div>
          </div>
          <div style="text-align:right">
            <div class="ct-ticket-ref">Référence</div>
            <div class="mono" style="font-size:17px;font-weight:600">${escapeHtml(ticket.ref)}</div>
          </div>
        </div>

        <div class="ct-ticket-route">
          <div>
            <div class="ct-route-code">${escapeHtml(ticket.originCode)}</div>
            <div class="ct-route-city">${escapeHtml(ticket.originName)}</div>
          </div>
          <div class="ct-route-mid">
            <div>${ticket.mode === 'avion' ? '✈︎' : '→'}</div>
            <div>${escapeHtml(ticket.duration)}</div>
          </div>
          <div class="ct-route-right">
            <div class="ct-route-code">${escapeHtml(ticket.destCode)}</div>
            <div class="ct-route-city">${escapeHtml(ticket.destName)}</div>
          </div>
        </div>

        <div class="ct-ticket-details">
          <div>
            <div class="ct-td-label">Passager principal</div>
            <div class="ct-td-val">${escapeHtml(ticket.firstName)} ${escapeHtml(ticket.lastName)}</div>
          </div>
          <div>
            <div class="ct-td-label">Date de voyage</div>
            <div class="ct-td-val tabular">${escapeHtml(ticket.travelDate)}</div>
          </div>
          <div>
            <div class="ct-td-label">Départ</div>
            <div class="ct-td-val tabular">${escapeHtml(ticket.departureTime)}</div>
          </div>
          <div>
            <div class="ct-td-label">Passagers</div>
            <div class="ct-td-val tabular">${ticket.passengers} personne${ticket.passengers > 1 ? 's' : ''}</div>
          </div>
          <div>
            <div class="ct-td-label">Classe</div>
            <div class="ct-td-val">${escapeHtml(ticket.travelClass)}</div>
          </div>
          <div>
            <div class="ct-td-label">Siège(s)</div>
            <div class="ct-td-val mono">${escapeHtml(ticket.seats)}</div>
          </div>
          <div>
            <div class="ct-td-label">Contact</div>
            <div class="ct-td-val">${escapeHtml(ticket.phone)}</div>
          </div>
          ${ticket.idNumber ? `
          <div>
            <div class="ct-td-label">Pièce d’identité</div>
            <div class="ct-td-val mono">${escapeHtml(ticket.idNumber)}</div>
          </div>` : ''}
        </div>

        <div class="ct-ticket-foot">
          <div>
            <div class="ct-barcode" aria-hidden="true"></div>
            <div style="font-size:11px;color:var(--muted);margin-top:6px" class="mono">${escapeHtml(ticket.ref)}-${escapeHtml(ticket.originCode)}${escapeHtml(ticket.destCode)} · REÇU FICTIF</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:12px;color:var(--muted)">Montant total indicatif</div>
            <div class="ct-ticket-total-val tabular">${formatFCFA(ticket.total)}</div>
          </div>
        </div>
      </article>
      <div class="ct-ticket-actions">
        <button type="button" class="ct-btn ct-btn--navy" data-print-ticket>Imprimer le billet</button>
        <a class="ct-btn ct-btn--amber" href="${stayUrl}">Trouver un logement à ${escapeHtml(ticket.destName)} (Congo Stay) ↗</a>
        <a class="ct-btn ct-btn--outline" href="billets.html">Mes billets</a>
        <a class="ct-btn ct-btn--outline" href="reserver.html">Nouveau trajet</a>
      </div>`;
  };

  const initChrome = () => {
    document.querySelectorAll('.ct-year').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
    updateTicketCount();

    const menuBtn = document.getElementById('ct-menu-toggle');
    const drawer = document.getElementById('ct-mobile-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  };

  window.CongoTrip = {
    escapeHtml,
    formatFCFA,
    loadData,
    getTickets,
    addTicket,
    removeTicket,
    updateTicketCount,
    ticketMarkup,
  };

  document.addEventListener('DOMContentLoaded', initChrome);
})();
