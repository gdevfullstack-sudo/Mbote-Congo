(() => {
  const isoDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const generateSeats = (mode, count) => {
    const seats = [];
    const cols = mode === 'avion' ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['1', '2', '3', '4'];
    const row = Math.floor(2 + Math.random() * 12);
    for (let i = 0; i < count; i++) {
      if (mode === 'avion') seats.push(`${row}${cols[i % cols.length]}`);
      else seats.push(`R${row}-${cols[i % cols.length]}`);
    }
    return seats.join(', ');
  };

  const generateRef = () => `CT-${Math.floor(1000 + Math.random() * 9000)}`;

  const initBooking = async () => {
    const root = document.getElementById('ct-booking-root');
    if (!root) return;

    const data = await CongoTrip.loadData();
    const params = new URLSearchParams(window.location.search);

    const tomorrow = new Date(Date.now() + 86400000);
    const paramMode = params.get('mode');
    const paramCompany = params.get('compagnie');
    const paramDest = params.get('destination');
    const matchedCompany = data.companies.find((c) => c.id === paramCompany);

    const state = {
      step: 1,
      mode: matchedCompany ? matchedCompany.mode : (paramMode === 'avion' || paramMode === 'bus' ? paramMode : ''),
      companyId: matchedCompany ? matchedCompany.id : '',
      originId: 'brazzaville',
      destId: (paramDest && data.cities.some((c) => c.id === paramDest) && paramDest !== 'brazzaville') ? paramDest : 'pointe-noire',
      travelDate: isoDate(tomorrow),
      departureTime: matchedCompany ? matchedCompany.horaires[0] : '',
      passengers: 1,
      classId: '',
      lastName: '',
      firstName: '',
      phone: '',
      email: '',
      idNumber: '',
    };

    if (matchedCompany) {
      state.step = 3;
      const modeObj = data.modes.find((m) => m.id === matchedCompany.mode);
      state.classId = modeObj?.classes[0]?.id || '';
    } else if (state.mode) {
      state.step = 2;
      const modeObj = data.modes.find((m) => m.id === state.mode);
      state.classId = modeObj?.classes[0]?.id || '';
    }

    const getModeObj = () => data.modes.find((m) => m.id === state.mode) || null;
    const getCompany = () => data.companies.find((c) => c.id === state.companyId) || null;
    const getCity = (id) => data.cities.find((c) => c.id === id) || data.cities[0];

    const calcTotal = () => {
      const company = getCompany();
      const modeObj = getModeObj();
      if (!company || !modeObj) return 0;
      const cls = modeObj.classes.find((c) => c.id === state.classId) || modeObj.classes[0];
      const routeFactor = (state.originId === 'brazzaville' && state.destId === 'ouesso')
        || (state.originId === 'ouesso' && state.destId === 'brazzaville')
        || (state.originId === 'pointe-noire' && state.destId === 'ouesso')
        || (state.originId === 'ouesso' && state.destId === 'pointe-noire')
        ? 1.25 : 1;
      return Math.round(company.basePrice * cls.multiplier * routeFactor) * state.passengers;
    };

    const renderStepper = () => {
      const steps = [
        { n: 1, label: 'Transport' },
        { n: 2, label: 'Compagnie' },
        { n: 3, label: 'Trajet' },
        { n: 4, label: 'Voyageur' },
      ];
      return `
        <div class="ct-stepper" aria-label="Étapes de réservation">
          ${steps.map((s) => `
            <div class="ct-step-ind ${state.step === s.n ? 'is-active' : ''} ${state.step > s.n ? 'is-done' : ''}">
              <span class="ct-step-num tabular">Étape ${s.n} / 4</span>
              <span class="ct-step-label">${s.label}</span>
            </div>`).join('')}
        </div>`;
    };

    const render = () => {
      if (state.step === 5 && state.lastTicket) {
        root.innerHTML = `
          <div class="ct-wizard-wrap">
            <div class="ct-ticket-banner">
              <h2>Bon voyage !</h2>
              <p>Votre réservation fictive est confirmée et enregistrée dans « Mes billets ».</p>
            </div>
            ${CongoTrip.ticketMarkup(state.lastTicket)}
          </div>`;
        const printBtn = root.querySelector('[data-print-ticket]');
        if (printBtn) printBtn.addEventListener('click', () => window.print());
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      const modeObj = getModeObj();
      const company = getCompany();
      const total = calcTotal();

      const step1Html = `
        <div class="ct-step-panel">
          <h2 class="ct-step-title">Comment souhaites-tu voyager ?</h2>
          <p class="ct-step-sub">Choisis entre un vol intérieur ou une liaison en autocar interurbain.</p>
          <div class="ct-choice-grid ct-choice-grid--2">
            ${data.modes.map((m) => `
              <button type="button" class="ct-choice ${state.mode === m.id ? 'is-selected' : ''}" data-pick-mode="${CongoTrip.escapeHtml(m.id)}">
                <div class="ct-choice-img">
                  <img src="${CongoTrip.escapeHtml(m.image)}" alt="Voyage en ${CongoTrip.escapeHtml(m.nom)}" referrerpolicy="no-referrer">
                </div>
                <strong>${CongoTrip.escapeHtml(m.nom)}</strong>
                <span>${CongoTrip.escapeHtml(m.subtitle)}</span>
              </button>`).join('')}
          </div>
        </div>`;

      const availableCompanies = data.companies.filter((c) => c.mode === state.mode);
      const step2Html = `
        <div class="ct-step-panel">
          <h2 class="ct-step-title">Choisis ta compagnie ${state.mode === 'avion' ? 'aérienne' : 'de bus'}</h2>
          <p class="ct-step-sub">Sélectionne l’agence avec laquelle tu souhaites effectuer ton trajet.</p>
          <div class="ct-choice-grid ct-choice-grid--3">
            ${availableCompanies.map((c) => `
              <button type="button" class="ct-choice ${state.companyId === c.id ? 'is-selected' : ''}" data-pick-company="${CongoTrip.escapeHtml(c.id)}">
                <div class="ct-choice-logo">
                  <img src="${CongoTrip.escapeHtml(c.logo)}" alt="Logo ${CongoTrip.escapeHtml(c.nom)}" referrerpolicy="no-referrer">
                </div>
                <strong>${CongoTrip.escapeHtml(c.nom)}</strong>
                <span class="tabular">Dès ${CongoTrip.formatFCFA(c.basePrice)} · ${CongoTrip.escapeHtml(c.duree)}</span>
              </button>`).join('')}
          </div>
        </div>`;

      const step3Html = company && modeObj ? `
        <div class="ct-step-panel">
          <h2 class="ct-step-title">Détails du trajet — ${CongoTrip.escapeHtml(company.nom)}</h2>
          <p class="ct-step-sub">Indique ta ville de départ, ta destination, la date et le nombre de voyageurs.</p>
          <div class="ct-form-grid ct-form-grid--2">
            <div class="ct-field">
              <label for="ct-origin">Ville de départ</label>
              <select id="ct-origin">
                ${data.cities.map((city) => `<option value="${city.id}" ${state.originId === city.id ? 'selected' : ''}>${CongoTrip.escapeHtml(city.nom)} (${city.code})</option>`).join('')}
              </select>
            </div>
            <div class="ct-field">
              <label for="ct-dest">Destination</label>
              <select id="ct-dest">
                ${data.cities.map((city) => `<option value="${city.id}" ${state.destId === city.id ? 'selected' : ''}>${CongoTrip.escapeHtml(city.nom)} (${city.code})</option>`).join('')}
              </select>
            </div>
            <div class="ct-field">
              <label for="ct-date">Date de voyage</label>
              <input id="ct-date" type="date" value="${CongoTrip.escapeHtml(state.travelDate)}" min="${isoDate(new Date())}">
            </div>
            <div class="ct-field">
              <label for="ct-time">Horaire de départ</label>
              <select id="ct-time">
                ${company.horaires.map((h) => `<option value="${h}" ${state.departureTime === h ? 'selected' : ''}>${h}</option>`).join('')}
              </select>
            </div>
            <div class="ct-field">
              <label for="ct-passengers">Nombre de personnes</label>
              <select id="ct-passengers">
                ${Array.from({ length: 8 }, (_, i) => i + 1).map((n) => `<option value="${n}" ${state.passengers === n ? 'selected' : ''}>${n} personne${n > 1 ? 's' : ''}</option>`).join('')}
              </select>
            </div>
            <div class="ct-field">
              <label for="ct-class">Classe / confort</label>
              <select id="ct-class">
                ${modeObj.classes.map((cls) => `<option value="${cls.id}" ${state.classId === cls.id ? 'selected' : ''}>${CongoTrip.escapeHtml(cls.nom)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="ct-recap-bar tabular">
            <span>${CongoTrip.escapeHtml(getCity(state.originId).nom)} → ${CongoTrip.escapeHtml(getCity(state.destId).nom)} · ${state.passengers} pers.</span>
            <span class="ct-recap-total" id="ct-live-total">${CongoTrip.formatFCFA(total)}</span>
          </div>
        </div>` : '';

      const step4Html = company && modeObj ? `
        <div class="ct-step-panel">
          <h2 class="ct-step-title">Tes informations voyageur</h2>
          <p class="ct-step-sub">Ces informations apparaîtront directement sur ton billet et reçu électronique.</p>
          <div class="ct-form-grid ct-form-grid--2">
            <div class="ct-field">
              <label for="ct-lastname">Nom</label>
              <input id="ct-lastname" type="text" placeholder="Ex. Nkodia" value="${CongoTrip.escapeHtml(state.lastName)}" required>
            </div>
            <div class="ct-field">
              <label for="ct-firstname">Prénom</label>
              <input id="ct-firstname" type="text" placeholder="Ex. Christelle" value="${CongoTrip.escapeHtml(state.firstName)}" required>
            </div>
            <div class="ct-field">
              <label for="ct-phone">Téléphone</label>
              <input id="ct-phone" type="tel" placeholder="Ex. +242 06 000 00 00" value="${CongoTrip.escapeHtml(state.phone)}" required>
            </div>
            <div class="ct-field">
              <label for="ct-email">E-mail (optionnel)</label>
              <input id="ct-email" type="email" placeholder="Ex. nom@exemple.cg" value="${CongoTrip.escapeHtml(state.email)}">
            </div>
            <div class="ct-field" style="grid-column: 1 / -1">
              <label for="ct-idnum">N° de pièce d’identité ou passeport (optionnel)</label>
              <input id="ct-idnum" type="text" placeholder="Ex. CG-2026-00412" value="${CongoTrip.escapeHtml(state.idNumber)}">
            </div>
          </div>
          <div class="ct-recap-bar tabular">
            <span><strong>${CongoTrip.escapeHtml(company.nom)}</strong> · ${CongoTrip.escapeHtml(getCity(state.originId).code)} → ${CongoTrip.escapeHtml(getCity(state.destId).code)} · ${CongoTrip.escapeHtml(state.travelDate)} à ${CongoTrip.escapeHtml(state.departureTime)} · ${state.passengers} pers.</span>
            <span class="ct-recap-total">${CongoTrip.formatFCFA(total)}</span>
          </div>
        </div>` : '';

      const content = state.step === 1 ? step1Html : state.step === 2 ? step2Html : state.step === 3 ? step3Html : step4Html;

      root.innerHTML = `
        <div class="ct-wizard-wrap">
          <div class="ct-wizard-head">
            <h1>Réserver un voyage.</h1>
            <p>Suis les 4 étapes pour générer instantanément ton billet électronique fictif.</p>
          </div>
          ${renderStepper()}
          <div class="ct-wizard-card">
            ${content}
            <p class="ct-error" id="ct-step-error" role="alert" hidden></p>
            <div class="ct-wizard-nav">
              ${state.step > 1
                ? `<button type="button" class="ct-btn ct-btn--outline" id="ct-prev-btn">← Précédent</button>`
                : `<a class="ct-btn ct-btn--outline" href="index.html">← Retour aux agences</a>`}
              ${state.step < 4
                ? `<button type="button" class="ct-btn ct-btn--primary" id="ct-next-btn">Continuer →</button>`
                : `<button type="button" class="ct-btn ct-btn--amber" id="ct-confirm-btn">Confirmer &amp; générer mon billet</button>`}
            </div>
          </div>
        </div>`;

      const showError = (msg) => {
        const err = document.getElementById('ct-step-error');
        if (!err) return;
        err.textContent = msg;
        err.hidden = false;
      };

      // Step 1 bindings
      root.querySelectorAll('[data-pick-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.pickMode;
          if (state.mode !== nextMode) {
            state.mode = nextMode;
            state.companyId = '';
            const m = getModeObj();
            state.classId = m?.classes[0]?.id || '';
          }
          state.step = 2;
          render();
        });
      });

      // Step 2 bindings
      root.querySelectorAll('[data-pick-company]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.companyId = btn.dataset.pickCompany;
          const comp = getCompany();
          if (comp) state.departureTime = comp.horaires[0];
          state.step = 3;
          render();
        });
      });

      // Step 3 bindings
      const originEl = document.getElementById('ct-origin');
      const destEl = document.getElementById('ct-dest');
      const dateEl = document.getElementById('ct-date');
      const timeEl = document.getElementById('ct-time');
      const passEl = document.getElementById('ct-passengers');
      const classEl = document.getElementById('ct-class');
      const liveTotalEl = document.getElementById('ct-live-total');

      const syncStep3 = () => {
        if (originEl) state.originId = originEl.value;
        if (destEl) state.destId = destEl.value;
        if (dateEl) state.travelDate = dateEl.value;
        if (timeEl) state.departureTime = timeEl.value;
        if (passEl) state.passengers = Number(passEl.value) || 1;
        if (classEl) state.classId = classEl.value;
        if (liveTotalEl) liveTotalEl.textContent = CongoTrip.formatFCFA(calcTotal());
      };
      [originEl, destEl, dateEl, timeEl, passEl, classEl].filter(Boolean).forEach((el) => {
        el.addEventListener('change', syncStep3);
      });

      // Step 4 bindings
      const lastEl = document.getElementById('ct-lastname');
      const firstEl = document.getElementById('ct-firstname');
      const phoneEl = document.getElementById('ct-phone');
      const emailEl = document.getElementById('ct-email');
      const idnumEl = document.getElementById('ct-idnum');
      const syncStep4 = () => {
        if (lastEl) state.lastName = lastEl.value;
        if (firstEl) state.firstName = firstEl.value;
        if (phoneEl) state.phone = phoneEl.value;
        if (emailEl) state.email = emailEl.value;
        if (idnumEl) state.idNumber = idnumEl.value;
      };
      [lastEl, firstEl, phoneEl, emailEl, idnumEl].filter(Boolean).forEach((el) => {
        el.addEventListener('input', syncStep4);
      });

      const prevBtn = document.getElementById('ct-prev-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          syncStep3();
          syncStep4();
          state.step = Math.max(1, state.step - 1);
          render();
        });
      }

      const nextBtn = document.getElementById('ct-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (state.step === 1 && !state.mode) {
            showError('Choisis d’abord un mode de transport (Avion ou Bus).');
            return;
          }
          if (state.step === 2 && !state.companyId) {
            showError('Sélectionne une compagnie pour continuer.');
            return;
          }
          if (state.step === 3) {
            syncStep3();
            if (state.originId === state.destId) {
              showError('La ville de départ et la destination doivent être différentes.');
              return;
            }
            if (!state.travelDate) {
              showError('Choisis une date de voyage.');
              return;
            }
          }
          state.step += 1;
          render();
        });
      }

      const confirmBtn = document.getElementById('ct-confirm-btn');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
          syncStep4();
          if (!state.lastName.trim() || !state.firstName.trim()) {
            showError('Merci d’indiquer ton nom et ton prénom.');
            return;
          }
          if (!state.phone.trim()) {
            showError('Merci d’indiquer un numéro de téléphone.');
            return;
          }

          const comp = getCompany();
          const m = getModeObj();
          const origin = getCity(state.originId);
          const dest = getCity(state.destId);
          const cls = m.classes.find((c) => c.id === state.classId) || m.classes[0];

          const ticket = {
            ref: generateRef(),
            mode: state.mode,
            companyId: comp.id,
            companyName: comp.nom,
            companyLogo: comp.logo,
            duration: comp.duree,
            originId: origin.id,
            originName: origin.nom,
            originCode: origin.code,
            destId: dest.id,
            destName: dest.nom,
            destCode: dest.code,
            travelDate: state.travelDate,
            departureTime: state.departureTime || comp.horaires[0],
            passengers: state.passengers,
            travelClass: cls.nom,
            seats: generateSeats(state.mode, state.passengers),
            firstName: state.firstName.trim(),
            lastName: state.lastName.trim().toUpperCase(),
            phone: state.phone.trim(),
            email: state.email.trim(),
            idNumber: state.idNumber.trim().toUpperCase(),
            total: calcTotal(),
            createdAt: new Date().toISOString(),
          };

          CongoTrip.addTicket(ticket);
          state.lastTicket = ticket;
          state.step = 5;
          render();
        });
      }
    };

    render();
  };

  document.addEventListener('DOMContentLoaded', initBooking);
})();
