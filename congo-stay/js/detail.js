(() => {
  const isoDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const computeNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const generateRef = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `CS-${num}`;
  };

  const initDetail = async () => {
    const root = document.getElementById('cs-detail-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const data = await CongoStay.loadData();
    const stay = data.stays.find((item) => item.id === id);

    if (!stay) {
      root.innerHTML = `
        <div class="container cs-section">
          <div class="cs-empty">
            <h3>Hébergement introuvable</h3>
            <p>L’adresse demandée n’est pas disponible dans le catalogue Congo Stay.</p>
            <a class="cs-btn cs-btn--primary" href="index.html">Retour au catalogue</a>
          </div>
        </div>`;
      return;
    }

    document.title = `${stay.nom} — Congo Stay`;

    const today = new Date();
    const defaultIn = new Date(today.getTime() + 86400000);
    const defaultOut = new Date(today.getTime() + 3 * 86400000);
    const related = data.stays.filter((item) => item.ville === stay.ville && item.id !== stay.id).slice(0, 3);

    root.innerHTML = `
      <section class="cs-section" style="padding-top:32px">
        <div class="container">
          <nav class="cs-breadcrumb" aria-label="Fil d’Ariane">
            <a href="index.html">Congo Stay</a>
            <span aria-hidden="true">/</span>
            <a href="index.html?ville=${encodeURIComponent(stay.ville)}#catalogue">${CongoStay.escapeHtml(stay.villeLabel)}</a>
            <span aria-hidden="true">/</span>
            <span>${CongoStay.escapeHtml(stay.nom)}</span>
          </nav>

          <div class="cs-detail-grid">
            <div>
              <div class="cs-detail-media">${CongoStay.mediaMarkup(stay, true)}</div>
              ${stay.photoNote ? `<p class="cs-note-inline" style="margin:-14px 0 20px">${CongoStay.escapeHtml(stay.photoNote)}</p>` : ''}

              <div class="cs-detail-head">
                <div class="cs-meta">
                  <span>${CongoStay.escapeHtml(stay.typeLabel)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${CongoStay.escapeHtml(stay.standing)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${CongoStay.escapeHtml(stay.quartier)}</span>
                </div>
                <h1>${CongoStay.escapeHtml(stay.nom)}</h1>
                <p style="margin-top:14px;color:var(--muted);font-size:16px;line-height:1.65">${CongoStay.escapeHtml(stay.description)}</p>
              </div>

              <div class="cs-detail-block">
                <h2>Informations pratiques</h2>
                <div class="cs-facts">
                  <div>
                    <div class="cs-fact-label">Adresse</div>
                    <div class="cs-fact-val">${CongoStay.escapeHtml(stay.adresse)}</div>
                  </div>
                  <div>
                    <div class="cs-fact-label">Arrivée / Départ</div>
                    <div class="cs-fact-val tabular">Dès ${CongoStay.escapeHtml(stay.checkIn)} · Jusqu’à ${CongoStay.escapeHtml(stay.checkOut)}</div>
                  </div>
                  <div>
                    <div class="cs-fact-label">Petit-déjeuner</div>
                    <div class="cs-fact-val">${CongoStay.escapeHtml(stay.petitDejeuner)}</div>
                  </div>
                  <div>
                    <div class="cs-fact-label">Capacité maximale</div>
                    <div class="cs-fact-val tabular">${stay.capaciteMax} personne${stay.capaciteMax > 1 ? 's' : ''}</div>
                  </div>
                </div>
              </div>

              <div class="cs-detail-block">
                <h2>Services &amp; équipements</h2>
                <ul class="cs-amenity-list">
                  ${stay.equipements.map((item) => `<li>${CongoStay.escapeHtml(item)}</li>`).join('')}
                </ul>
              </div>

              <div class="cs-detail-block">
                <h2>Organiser ton voyage</h2>
                <p style="color:var(--muted);margin-bottom:14px">Réserve ton trajet en bus ou en avion vers ${CongoStay.escapeHtml(stay.villeLabel)} avec nos agences partenaires sur <strong>CongoTrip</strong>.</p>
                <a class="cs-btn cs-btn--outline" href="../congo-trip/reserver.html?destination=${encodeURIComponent(stay.ville)}">Réserver un trajet vers ${CongoStay.escapeHtml(stay.villeLabel)} ↗</a>
              </div>
            </div>

            <aside class="cs-booking-panel" aria-labelledby="booking-heading">
              <div class="cs-booking-price">
                <div>
                  <strong class="tabular" id="cs-unit-price">${CongoStay.formatFCFA(stay.chambres[0].prix)}</strong>
                  <span> / nuit</span>
                </div>
                <span id="booking-heading">Réserver</span>
              </div>

              <div id="cs-booking-area">
                <form class="cs-booking-form" id="cs-booking-form" novalidate>
                  <div class="cs-field">
                    <label for="cs-room">Type de chambre</label>
                    <select id="cs-room" name="room">
                      ${stay.chambres.map((ch, idx) => `<option value="${CongoStay.escapeHtml(ch.id)}" data-price="${ch.prix}" data-cap="${ch.capacite}" ${idx === 0 ? 'selected' : ''}>${CongoStay.escapeHtml(ch.nom)} — ${CongoStay.formatFCFA(ch.prix)} / nuit (${ch.capacite} pers.)</option>`).join('')}
                    </select>
                  </div>

                  <div class="cs-form-row">
                    <div class="cs-field">
                      <label for="cs-checkin">Arrivée</label>
                      <input id="cs-checkin" type="date" value="${isoDate(defaultIn)}" min="${isoDate(today)}" required>
                    </div>
                    <div class="cs-field">
                      <label for="cs-checkout">Départ</label>
                      <input id="cs-checkout" type="date" value="${isoDate(defaultOut)}" min="${isoDate(defaultIn)}" required>
                    </div>
                  </div>

                  <div class="cs-field">
                    <label for="cs-guests">Voyageurs</label>
                    <select id="cs-guests" name="guests">
                      ${Array.from({ length: stay.capaciteMax }, (_, i) => i + 1).map((n) => `<option value="${n}" ${n === Math.min(2, stay.capaciteMax) ? 'selected' : ''}>${n} personne${n > 1 ? 's' : ''}</option>`).join('')}
                    </select>
                  </div>

                  <div class="cs-field">
                    <label for="cs-guest-name">Nom complet</label>
                    <input id="cs-guest-name" type="text" placeholder="Ex. Grâce Moukoko" required>
                  </div>

                  <div class="cs-field">
                    <label for="cs-guest-contact">Téléphone ou e-mail</label>
                    <input id="cs-guest-contact" type="text" placeholder="Ex. +242 06 000 00 00" required>
                  </div>

                  <div class="cs-summary-box tabular" id="cs-summary"></div>
                  <p class="cs-form-error" id="cs-form-error" role="alert" hidden></p>

                  <button type="submit" class="cs-btn cs-btn--primary cs-btn--full">Confirmer la demande</button>
                  <p class="cs-note-inline">Aucun paiement en ligne requis. Votre demande est enregistrée dans « Mes réservations » sur cet appareil avec un récapitulatif complet.</p>
                </form>
              </div>
            </aside>
          </div>
        </div>
      </section>

      ${related.length ? `
        <section class="cs-section cs-section--sand">
          <div class="container">
            <div class="cs-section-head">
              <div>
                <h2>Autres adresses à ${CongoStay.escapeHtml(stay.villeLabel)}</h2>
                <p>Compare les hébergements disponibles dans la même ville.</p>
              </div>
              <a class="cs-btn cs-btn--outline" href="index.html?ville=${encodeURIComponent(stay.ville)}#catalogue">Voir la ville</a>
            </div>
            <div class="cs-grid">
              ${related.map((item) => CongoStay.stayCardMarkup(item)).join('')}
            </div>
          </div>
        </section>` : ''}
    `;

    CongoStay.bindImageFallbacks(root);

    const form = document.getElementById('cs-booking-form');
    const roomSel = document.getElementById('cs-room');
    const checkInInput = document.getElementById('cs-checkin');
    const checkOutInput = document.getElementById('cs-checkout');
    const guestsSel = document.getElementById('cs-guests');
    const nameInput = document.getElementById('cs-guest-name');
    const contactInput = document.getElementById('cs-guest-contact');
    const unitPriceEl = document.getElementById('cs-unit-price');
    const summaryEl = document.getElementById('cs-summary');
    const errEl = document.getElementById('cs-form-error');
    const bookingArea = document.getElementById('cs-booking-area');

    const getSelection = () => {
      const room = stay.chambres.find((c) => c.id === roomSel.value) || stay.chambres[0];
      const nights = computeNights(checkInInput.value, checkOutInput.value);
      const total = room.prix * nights;
      return { room, nights, total };
    };

    const paintSummary = () => {
      const { room, nights, total } = getSelection();
      if (unitPriceEl) unitPriceEl.textContent = CongoStay.formatFCFA(room.prix);
      if (!summaryEl) return;
      if (nights <= 0) {
        summaryEl.innerHTML = `<div class="cs-summary-line"><span>Choisissez une date de départ postérieure à l’arrivée.</span></div>`;
        return;
      }
      summaryEl.innerHTML = `
        <div class="cs-summary-line">
          <span>${CongoStay.formatFCFA(room.prix)} × ${nights} nuit${nights > 1 ? 's' : ''}</span>
          <span>${CongoStay.formatFCFA(total)}</span>
        </div>
        <div class="cs-summary-line cs-summary-total">
          <span>Estimation totale</span>
          <span>${CongoStay.formatFCFA(total)}</span>
        </div>`;
    };

    [roomSel, checkInInput, checkOutInput, guestsSel].forEach((el) => {
      el.addEventListener('change', paintSummary);
    });
    paintSummary();

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      errEl.hidden = true;
      const { room, nights, total } = getSelection();
      const guestName = nameInput.value.trim();
      const guestContact = contactInput.value.trim();

      if (nights <= 0) {
        errEl.textContent = 'La date de départ doit être après la date d’arrivée.';
        errEl.hidden = false;
        return;
      }
      if (!guestName) {
        errEl.textContent = 'Merci d’indiquer votre nom complet.';
        errEl.hidden = false;
        nameInput.focus();
        return;
      }
      if (!guestContact) {
        errEl.textContent = 'Merci d’indiquer un numéro de téléphone ou un e-mail.';
        errEl.hidden = false;
        contactInput.focus();
        return;
      }

      const ref = generateRef();
      CongoStay.addReservation({
        ref,
        stayId: stay.id,
        stayName: stay.nom,
        villeLabel: stay.villeLabel,
        roomName: room.nom,
        checkIn: checkInInput.value,
        checkOut: checkOutInput.value,
        nights,
        guests: Number(guestsSel.value) || 1,
        total,
        guestName,
        guestContact,
        createdAt: new Date().toISOString(),
      });

      bookingArea.innerHTML = `
        <div class="cs-confirm-card">
          <h3>Demande enregistrée</h3>
          <p>Référence : <strong class="tabular">${CongoStay.escapeHtml(ref)}</strong></p>
          <p>${CongoStay.escapeHtml(room.nom)} · ${nights} nuit${nights > 1 ? 's' : ''} · ${CongoStay.escapeHtml(checkInInput.value)} → ${CongoStay.escapeHtml(checkOutInput.value)}</p>
          <p>Total estimé : <strong class="tabular">${CongoStay.formatFCFA(total)}</strong></p>
          <a class="cs-btn cs-btn--primary cs-btn--full" href="reservations.html">Voir mes réservations</a>
          <a class="cs-btn cs-btn--outline cs-btn--full" href="../congo-trip/reserver.html?destination=${encodeURIComponent(stay.ville)}">Réserver mon trajet (CongoTrip) ↗</a>
          <a class="cs-btn cs-btn--outline cs-btn--full" href="index.html">Explorer d’autres adresses</a>
        </div>`;
    });
  };

  document.addEventListener('DOMContentLoaded', initDetail);
})();
