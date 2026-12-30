window.CONGO_TRIP_DATA = {
  "brand": "CongoTrip",
  "currency": "FCFA",
  "cities": [
    {
      "id": "brazzaville",
      "nom": "Brazzaville",
      "code": "BZV"
    },
    {
      "id": "pointe-noire",
      "nom": "Pointe-Noire",
      "code": "PNR"
    },
    {
      "id": "oyo",
      "nom": "Oyo",
      "code": "OYO"
    },
    {
      "id": "ouesso",
      "nom": "Ouesso",
      "code": "OUE"
    },
    {
      "id": "dolisie",
      "nom": "Dolisie",
      "code": "DIS"
    },
    {
      "id": "nkayi",
      "nom": "Nkayi",
      "code": "NKY"
    }
  ],
  "modes": [
    {
      "id": "avion",
      "nom": "Avion",
      "subtitle": "Vols intérieurs rapides entre les grandes villes du Congo.",
      "image": "assets/flight-congo.jpg",
      "classes": [
        {
          "id": "eco",
          "nom": "Économique",
          "multiplier": 1
        },
        {
          "id": "aff",
          "nom": "Affaires",
          "multiplier": 1.65
        }
      ]
    },
    {
      "id": "bus",
      "nom": "Bus",
      "subtitle": "Liaisons routières confortables sur les grands axes nationaux.",
      "image": "assets/bus-route.jpg",
      "classes": [
        {
          "id": "std",
          "nom": "Standard",
          "multiplier": 1
        },
        {
          "id": "vip",
          "nom": "Confort VIP",
          "multiplier": 1.35
        }
      ]
    }
  ],
  "companies": [
    {
      "id": "ocean-du-nord",
      "nom": "Océan du Nord",
      "mode": "bus",
      "modeLabel": "Bus de voyage",
      "logo": "../assets/partners/ocean-du-nord.png",
      "basePrice": 12000,
      "duree": "8h – 12h selon trajet",
      "horaires": [
        "06h30",
        "08h00",
        "14h00"
      ],
      "axes": "Brazzaville · Pointe-Noire · Oyo · Ouesso",
      "description": "Compagnie routière historique reliant les principales villes du nord au sud avec des autocars climatisés, des départs quotidiens réguliers et un suivi bagages organisé.",
      "atouts": [
        "Autocars climatisés",
        "Départs matin et midi",
        "Arrêts sécurisés"
      ]
    },
    {
      "id": "nzoko",
      "nom": "Nzoko Transport",
      "mode": "bus",
      "modeLabel": "Bus de voyage",
      "logo": "../assets/partners/nzoko.webp",
      "basePrice": 11000,
      "duree": "7h30 – 9h selon trajet",
      "horaires": [
        "06h00",
        "09h30",
        "13h30"
      ],
      "axes": "Brazzaville · Dolisie · Pointe-Noire",
      "description": "Acteur reconnu du transport interurbain sur la Route Nationale 1, offrant des voyages fiables entre la capitale, le Niari et le littoral atlantique.",
      "atouts": [
        "Ligne directe RN1",
        "Sièges inclinables",
        "Accueil en gare"
      ]
    },
    {
      "id": "transbony",
      "nom": "Transbony Voyages",
      "mode": "bus",
      "modeLabel": "Bus de voyage",
      "logo": "../assets/partners/transbony.jpg",
      "basePrice": 10500,
      "duree": "6h – 9h30 selon trajet",
      "horaires": [
        "07h00",
        "10h00",
        "15h00"
      ],
      "axes": "Brazzaville · Nkayi · Pointe-Noire",
      "description": "Service d’autocar apprécié pour sa ponctualité et ses liaisons pratiques desservant Nkayi, Dolisie et la côte ponténégrine à tarif accessible.",
      "atouts": [
        "Tarifs accessibles",
        "Bagages inclus (20 kg)",
        "Équipage expérimenté"
      ]
    },
    {
      "id": "ecair",
      "nom": "ECAir",
      "mode": "avion",
      "modeLabel": "Compagnie aérienne",
      "logo": "../assets/partners/ecair.png",
      "basePrice": 68000,
      "duree": "55 min – 1h25",
      "horaires": [
        "07h15",
        "11h45",
        "17h00"
      ],
      "axes": "Brazzaville · Pointe-Noire · Oyo · Ouesso",
      "description": "Equatorial Congo Airlines dessert les liaisons domestiques phares entre les aéroports de Maya-Maya, Agostinho-Neto, Ollombo et Ouesso avec un service cabine attentif.",
      "atouts": [
        "Cabine Éco & Affaires",
        "Bagage en soute inclus",
        "Vols directs"
      ]
    },
    {
      "id": "tac",
      "nom": "TAC — Trans Air Congo",
      "mode": "avion",
      "modeLabel": "Compagnie aérienne",
      "logo": "../assets/partners/tac.jpg",
      "basePrice": 65000,
      "duree": "50 min – 1h15",
      "horaires": [
        "06h45",
        "13h10",
        "18h15"
      ],
      "axes": "Brazzaville · Pointe-Noire · Régional",
      "description": "Compagnie aérienne congolaise solidement implantée offrant des rotations fréquentes entre Brazzaville et Pointe-Noire pour les voyages d’affaires et familiaux.",
      "atouts": [
        "Fréquences quotidiennes",
        "Enregistrement rapide",
        "Liaison BZV–PNR phare"
      ]
    },
    {
      "id": "canadian-airways-congo",
      "nom": "Canadian Airways Congo",
      "mode": "avion",
      "modeLabel": "Compagnie aérienne",
      "logo": "../assets/partners/canadian-airways-congo.png",
      "basePrice": 72000,
      "duree": "55 min – 1h30",
      "horaires": [
        "08h20",
        "14h30",
        "17h45"
      ],
      "axes": "Brazzaville · Pointe-Noire · Ouesso",
      "description": "Compagnie privée spécialisée dans les liaisons intérieures au Congo, reliant efficacement la capitale économique, la capitale politique et le nord du pays.",
      "atouts": [
        "Ponctualité reconnue",
        "Personnel de bord bilingue",
        "Connexions intérieures"
      ]
    }
  ]
};
