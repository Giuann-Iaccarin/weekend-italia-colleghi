// Dati generati da build_data.py (ricerca del 18 dicembre 2026)
const trip = {
  "meta": {
    "departure": "Napoli (NAP)",
    "lastUpdated": "Aggiornato il 18 dicembre 2026",
    "slug": "weekend-italia",
    "title": "Weekend in Italia con i colleghi",
    "shortTitle": "Weekend Italia",
    "guests": 8,
    "nights": 2,
    "rooms": 4,
    "checkin": "2027-05-07",
    "checkout": "2027-05-09",
    "datesLabel": "Ven 7 – Dom 9 Maggio 2027",
    "budgetPerPerson": 200,
    "extraPerPerson": 10,
    "gradient": "from-teal-700 via-emerald-700 to-slate-900",
    "description": "Confronto di 4 mete in Italia (esclusi Bologna e Napoli) per 8 colleghi: trasporto con 2 auto o treno, alloggio, cibo, itinerario del weekend e preventivo componibile.",
    "priceSources": "Alloggi: Booking.com per 8 adulti, 2 notti (verificati il 18 dic 2026). Trasporto, carburante, pedaggi e treni: stime, tranne il pedaggio Napoli-Bari verificato.",
    "stayCriteria": "Appartamenti con voto alto per 8 adulti (1 casa da 8 posti oppure 2 appartamenti da 4), prezzo totale più basso, cancellazione gratuita dove disponibile.",
    "transportTitle": "Come arrivare da Napoli",
    "transportNote": "Prezzo = andata e ritorno a persona. Auto: 2 auto da 4, carburante e pedaggi divisi. Le tariffe treno/bus sono stime.",
    "recommendation": "Bari ha il miglior equilibrio (~90 € a persona tra viaggio e alloggio, 3 ore di auto, cancellazione gratuita). Lecce costa quasi uguale con un unico appartamento da 8, ma sono 5 ore di viaggio. Roma costa il doppio.",
    "itineraryNote": "Itinerario indicativo in auto: partenza venerdì pomeriggio, rientro domenica sera.",
    "footer": "Prezzi controllati il 18 dicembre 2026: possono cambiare. Non è una prenotazione."
  },
  "destinations": [
    {
      "id": "bari",
      "name": "Bari",
      "country": "Puglia",
      "flag": "🇮🇹",
      "why": "Vicina (256 km), pedaggio verificato ~20 euro, alloggi economici, cibo da strada ottimo",
      "vibe": "",
      "carNeeded": false,
      "foodPerDay": 38,
      "foodNote": "35-40 euro/persona (panzerotti, orecchiette, focaccia, crudo di mare)",
      "localPerPerson": 5,
      "transferNote": "",
      "bookingQuery": "Bari",
      "highlights": [
        "Bari Vecchia e orecchiette di Strada Arco Basso",
        "Basilica di San Nicola e lungomare",
        "Polignano a Mare (30 min) o Monopoli"
      ],
      "pros": [
        "Alloggio e viaggio entrambi bassi",
        "Solo ~3h di auto",
        "Sistemazione verificata con cancellazione gratuita"
      ],
      "cons": [
        "Alloggio combo di 2 appartamenti (non 1 unico per 8)",
        "Treno meno conveniente dell'auto"
      ],
      "transport": [
        {
          "id": "t0",
          "label": "Auto x2 (4+4)",
          "detail": "256 km, A16+A14, 512 km A/R; carburante ~65 euro/auto (stima 7 L/100, 1,8 euro/L) + pedaggio 2x20,20",
          "perPerson": 26,
          "estimate": true,
          "source": "unipolmove/telepass calcolo pedaggio; carburante stima",
          "url": null
        },
        {
          "id": "t1",
          "label": "Treno Intercity/Frecciarossa",
          "detail": "~1h45-3h, ~25-35 euro a tratta",
          "perPerson": 55,
          "estimate": true,
          "source": "stima, non verificato su Trenitalia/Italo",
          "url": null
        }
      ],
      "stays": [
        {
          "id": "s0",
          "name": "Bovio28studios (2 appartamenti da 4 posti, ~244+264)",
          "type": "2 appartamenti",
          "rating": 9.4,
          "total": 508,
          "cancellation": "gratuita fino al 1 mag 2027 (tariffe Flexible)",
          "url": "https://www.booking.com/hotel/it/bovio28studios.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        },
        {
          "id": "s1",
          "name": "Villa Memena (4 camere/8 adulti)",
          "type": "appartamento",
          "rating": 9.6,
          "total": 652,
          "cancellation": "da verificare",
          "url": "https://www.booking.com/hotel/it/villa-memena.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        },
        {
          "id": "s2",
          "name": "Rossani Suites&Aparts",
          "type": "appartamento",
          "rating": 9.2,
          "total": 698,
          "cancellation": "da verificare",
          "url": "https://www.booking.com/hotel/it/rossani-suites-aparts.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        }
      ],
      "itinerary": [
        {
          "title": "Venerdì 7 maggio",
          "steps": [
            "Partenza pomeriggio/sera da Napoli",
            "Cena in centro, passeggiata Bari Vecchia"
          ]
        },
        {
          "title": "Sabato 8 maggio",
          "steps": [
            "Mattina Bari Vecchia + San Nicola",
            "Pranzo panzerotti",
            "Pomeriggio Polignano a Mare, tramonto",
            "Cena e serata a Bari"
          ]
        },
        {
          "title": "Domenica 9 maggio",
          "steps": [
            "Lungomare e Murat",
            "Pranzo",
            "Rientro a Napoli nel pomeriggio"
          ]
        }
      ],
      "estimateOnly": false
    },
    {
      "id": "lecce",
      "name": "Lecce",
      "country": "Puglia",
      "flag": "🇮🇹",
      "why": "Alloggio piu economico trovato, unico appartamento da 8 posti, citta barocca",
      "vibe": "",
      "carNeeded": false,
      "foodPerDay": 32,
      "foodNote": "30-35 euro/persona (rustici, pasticciotto, pucce)",
      "localPerPerson": 5,
      "transferNote": "",
      "bookingQuery": "Lecce",
      "highlights": [
        "Centro barocco: Santa Croce, Piazza Duomo",
        "Anfiteatro romano",
        "Otranto o Gallipoli (45 min) in giornata"
      ],
      "pros": [
        "Alloggio piu basso (486 per 8, appartamento unico)",
        "Tanto da vedere"
      ],
      "cons": [
        "Viaggio lungo (5h per tratta) per un weekend",
        "Pedaggi non verificati"
      ],
      "transport": [
        {
          "id": "t0",
          "label": "Auto x2 (4+4)",
          "detail": "~410 km a tratta, ~5h; carburante ~100/auto + pedaggi A16/A14 ~25 a tratta (stima, Napoli-Lecce non trovato)",
          "perPerson": 36,
          "estimate": true,
          "source": "stima",
          "url": null
        },
        {
          "id": "t1",
          "label": "Bus (FlixBus/simili)",
          "detail": "~8-21 euro a tratta, ~6h",
          "perPerson": 35,
          "estimate": true,
          "source": "Omio/Kombo medie, stima",
          "url": null
        },
        {
          "id": "t2",
          "label": "Treno",
          "detail": "media ~37-46 euro a tratta, 5-6h",
          "perPerson": 80,
          "estimate": true,
          "source": "Omio/Kombo media, stima",
          "url": null
        }
      ],
      "stays": [
        {
          "id": "s0",
          "name": "Home Marlu Barocca (appartamento 5 camere, 8 posti)",
          "type": "appartamento",
          "rating": 9.4,
          "total": 486,
          "cancellation": "gratuita fino al 29 apr 2027",
          "url": "https://www.booking.com/hotel/it/home-marlu-barocca.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR&highlighted_blocks=1302399501_403110027_0_0_0",
          "estimate": false
        },
        {
          "id": "s1",
          "name": "Lecce Stazione Centrale (4 camere)",
          "type": "B&B",
          "rating": 8.0,
          "total": 480,
          "cancellation": "gratuita fino al 7 mag (stanze verificate singolarmente, totale da ricomporre)",
          "url": "https://www.booking.com/hotel/it/lecce-stazione-centrale.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        },
        {
          "id": "s2",
          "name": "WHITEHOUSE",
          "type": "B&B",
          "rating": 8.4,
          "total": 600,
          "cancellation": "da verificare",
          "url": "https://www.booking.com/hotel/it/whitehouse-lecce.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        }
      ],
      "itinerary": [
        {
          "title": "Venerdì 7 maggio",
          "steps": [
            "Partenza tardo pomeriggio",
            "Cena in centro"
          ]
        },
        {
          "title": "Sabato 8 maggio",
          "steps": [
            "Mattina centro barocco",
            "Pranzo",
            "Pomeriggio Otranto/Gallipoli",
            "Cena e aperitivo"
          ]
        },
        {
          "title": "Domenica 9 maggio",
          "steps": [
            "Mattina Chiese e mercati",
            "Pranzo",
            "Rientro (5h)"
          ]
        }
      ],
      "estimateOnly": false
    },
    {
      "id": "matera",
      "name": "Matera",
      "country": "Basilicata",
      "flag": "🇮🇹",
      "why": "Unesco, 230 km da Napoli, casa vacanze da 8 posti",
      "vibe": "",
      "carNeeded": false,
      "foodPerDay": 32,
      "foodNote": "30-35 euro/persona",
      "localPerPerson": 5,
      "transferNote": "",
      "bookingQuery": "Matera",
      "highlights": [
        "Sassi di Matera",
        "Chiese rupestri e Murgia",
        "Belvedere Murgia Timone"
      ],
      "pros": [
        "Meta suggestiva",
        "Casa unica per 8, voto 9.7"
      ],
      "cons": [
        "Serve auto, nessun treno diretto",
        "Alloggio piu caro di Lecce/Bari"
      ],
      "transport": [
        {
          "id": "t0",
          "label": "Auto x2 (4+4)",
          "detail": "~230 km a tratta (A16 + Bradanica, pedaggi ridotti); ~60 carburante + ~20 pedaggi per auto (stima)",
          "perPerson": 20,
          "estimate": true,
          "source": "stima",
          "url": null
        },
        {
          "id": "t1",
          "label": "Bus",
          "detail": "nessun treno diretto da Napoli; bus con cambio, prezzo non verificato",
          "perPerson": 40,
          "estimate": true,
          "source": "stima",
          "url": null
        }
      ],
      "stays": [
        {
          "id": "s0",
          "name": "A Matera Sotto i pini (casa 3 camere, 8 posti)",
          "type": "casa vacanze",
          "rating": 9.7,
          "total": 598,
          "cancellation": "gratuita fino al 29 apr 2027 (tariffa 598; 692 con tassa piu alta)",
          "url": "https://www.booking.com/hotel/it/a-matera-quot-sotto-i-pini-quot.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR&highlighted_blocks=325608501_115154732_5_0_0",
          "estimate": false
        },
        {
          "id": "s1",
          "name": "Frammenti",
          "type": "affittacamere",
          "rating": 9.2,
          "total": 739,
          "cancellation": "da verificare",
          "url": "https://www.booking.com/hotel/it/frammenti-residence.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        }
      ],
      "itinerary": [
        {
          "title": "Venerdì 7 maggio",
          "steps": [
            "Partenza pomeriggio",
            "Cena nei Sassi"
          ]
        },
        {
          "title": "Sabato 8 maggio",
          "steps": [
            "Sassi e Cattedrale",
            "Pranzo",
            "Chiese rupestri",
            "Cena"
          ]
        },
        {
          "title": "Domenica 9 maggio",
          "steps": [
            "Belvedere Murgia",
            "Rientro"
          ]
        }
      ],
      "estimateOnly": false
    },
    {
      "id": "roma",
      "name": "Roma",
      "country": "Lazio",
      "flag": "🇮🇹",
      "why": "Termine di confronto: trasporto economico ma alloggio costoso",
      "vibe": "",
      "carNeeded": false,
      "foodPerDay": 45,
      "foodNote": "40-50 euro/persona",
      "localPerPerson": 10,
      "transferNote": "",
      "bookingQuery": "Roma",
      "highlights": [
        "Centro storico",
        "Trastevere",
        "Vaticano"
      ],
      "pros": [
        "Viaggio breve"
      ],
      "cons": [
        "Alloggio circa il doppio (>=1032 euro)",
        "Tassa di soggiorno alta"
      ],
      "transport": [
        {
          "id": "t0",
          "label": "Treno regionale/Frecce",
          "detail": "~1h10-2h40, ~12-30 euro a tratta",
          "perPerson": 50,
          "estimate": true,
          "source": "stima non verificata",
          "url": null
        }
      ],
      "stays": [
        {
          "id": "s0",
          "name": "Numa Rome Verso (aparthotel)",
          "type": "aparthotel",
          "rating": 9.1,
          "total": 1032,
          "cancellation": "da verificare",
          "url": "https://www.booking.com/hotel/it/numa-roma-verso.html?aid=8132308&checkin=2027-05-07&checkout=2027-05-09&no_rooms=4&group_adults=8&selected_currency=EUR",
          "estimate": false
        }
      ],
      "itinerary": [
        {
          "title": "Venerdì 7 maggio",
          "steps": [
            "Treno serale",
            "Cena a Trastevere"
          ]
        },
        {
          "title": "Sabato 8 maggio",
          "steps": [
            "Colosseo/Fori",
            "Pranzo",
            "Pantheon, Navona",
            "Cena"
          ]
        },
        {
          "title": "Domenica 9 maggio",
          "steps": [
            "Vaticano o Villa Borghese",
            "Rientro"
          ]
        }
      ],
      "estimateOnly": false
    }
  ]
};

export default trip;
