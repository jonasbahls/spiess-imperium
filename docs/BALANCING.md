# Balancing

Erzeugt mit `npm run sim`. Simulation und Spiel benutzen dieselben Formeln und Werte aus `src/core/balance.ts`.

## Vorher: Werte aus dem Plan
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 27 min | 51 min | 62 min | **2:21 h** | 2:24 h | 2:25 h |
| Normal | 32 min | 49 min | 61 min | **2:21 h** | 2:24 h | 2:25 h |
| Gemütlich | 41 min | 51 min | 61 min | **2:33 h** | 2:36 h | 2:37 h |
| Planlos | 37 min | 73 min | 108 min | **3:39 h** | 3:43 h | 3:45 h |

## Version 1.0
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 30 min | 71 min | 76 min | **2:57 h** | 3:01 h | 3:02 h |
| Normal | 36 min | 74 min | 73 min | **3:03 h** | 3:06 h | 3:08 h |
| Gemütlich | 44 min | 77 min | 74 min | **3:15 h** | 3:19 h | 3:20 h |
| Planlos | 41 min | 109 min | 107 min | **4:17 h** | 4:22 h | 4:24 h |

## Jetzt: mit Fleischschale, Theke und Fleischsorten
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 34 min | 87 min | 68 min | **3:09 h** | 3:12 h | 3:14 h |
| Normal | 41 min | 81 min | 62 min | **3:04 h** | 3:08 h | 3:09 h |
| Gemütlich | 51 min | 81 min | 60 min | **3:12 h** | 3:15 h | 3:17 h |
| Planlos | 53 min | 120 min | 77 min | **4:10 h** | 4:15 h | 4:16 h |

## Einzelne Vorgaben (Spieler „Normal“, ohne Kalle)
| Vorgabe | Soll | Plan | Version 1.0 | jetzt |
|---|---|---|---|---|
| Erster Kauf (Normal) | etwa 30 s | 28 s | 28 s | 28 s |
| Käufe in den ersten 5 Minuten | etwa 9 | 9 | 9 | 9 |
| Kassierer | 9 ± 5 min | 7,2 min | 8,5 min | 7,2 min |
| Beleger | 19 ± 5 min | 16,5 min | 17,6 min | 16,7 min |
| Schneider | 27 ± 5 min | 28,8 min | 30,1 min | 27,8 min |
| Längste Zeit ohne Kauf | etwa 5 min | 5,5 min | 5,0 min | 4,7 min |
| Werkzeuge vor dem Ende | 10 von 10 | 10 von 10 | 10 von 10 | 10 von 10 |

## Geänderte Werte
Kosten und Ziele. Die neuen Verbesserungen bringen viel Geld, deshalb sind vor allem die Ziele gestiegen.

| Wert | Plan | Version 1.0 | jetzt |
|---|---|---|---|
| Stumpfes Küchenmesser | 50 € | 54 € | 61 € |
| Brotmesser | 480 € | 600 € | 680 € |
| Scharfes Dönermesser | 1.800 € | 3.700 € | 7.700 € |
| Damaszener-Säbel | 54.000 € | 110.000 € | 45.000 € |
| Elektromesser | 135.000 € | 200.000 € | 180.000 € |
| Turbo-Kettensäge | 1.100.000 € | 1.100.000 € | 870.000 € |
| Laserschneider | 19.000.000 € | 29.000.000 € | 27.000.000 € |
| Plasma-Schwert | 95.000.000 € | 100.000.000 € | 200.000.000 € |
| Kassierer einstellen | 140 € | 220 € | 140 € |
| Beleger einstellen | 420 € | 520 € | 740 € |
| Schneider einstellen | 1.800 € | 2.000 € | 2.500 € |
| Laden 1: Startkosten Training | 36 € | 40 € | 45 € |
| Laden 1: Ziel | 10.000 € | 14.000 € | 82.000 € |
| Laden 2: Startkosten Preis-Stufe | 54 € | 65 € | 520 € |
| Laden 2: Startkosten Training | 325 € | 900 € | 830 € |
| Laden 2: Ziel | 7.000.000 € | 5.300.000 € | 42.000.000 € |
| Laden 3: Startkosten Preis-Stufe | 950 € | 1.500 € | 11.000 € |
| Laden 3: Startkosten Training | 5.700 € | 4.700 € | 24.000 € |
| Laden 3: Ziel | 950.000.000 € | 860.000.000 € | 2.200.000.000 € |

## Neue Verbesserungen
- **Fleisch:** jede Sorte hebt den Preis um 20 % und bleibt beim Ladenwechsel. Tiefkühl-Spieß 75 € (ab Laden 1), Frisches Hähnchen 1.200 € (ab Laden 1), Kalb vom Metzger 54.000 € (ab Laden 2), Bio-Weiderind 420.000 € (ab Laden 2), Dry-Aged-Rind 22.000.000 € (ab Laden 3), Wagyu-Spieß 160.000.000 € (ab Laden 3).
- **Fleischschale:** ab dem Kassierer, je Stufe 2 Plätze mehr und 10 Minuten mehr Offline-Zeit. Startet in jedem Laden neu.
- **Theke:** ab dem Beleger, je Stufe machen Beleger und Kassierer einen Döner mehr gleichzeitig. Startet in jedem Laden neu.

| Ausbau | Kosten je Stufe |
|---|---|
| Fleischschale, Laden 1 | 320 €, 800 €, 2.000 €, 5.000 €, 12.500 €, 31.250 € |
| Theke, Laden 1 | 4.600 €, 27.600 €, 165.600 € |
| Fleischschale, Laden 2 | 1.700 €, 4.250 €, 10.625 €, 26.563 €, 66.406 €, 166.016 € |
| Theke, Laden 2 | 49.000 €, 294.000 €, 1.764.000 € |
| Fleischschale, Laden 3 | 300.000 €, 750.000 €, 1.875.000 €, 4.687.500 €, 11.718.750 €, 29.296.875 € |
| Theke, Laden 3 | 2.300.000 €, 13.800.000 €, 82.800.000 € |

## Offline
Spieler „Normal“ mit drei Sitzungen am Tag, Pausen 4,5, 6,5 und 11,5 Stunden, mit Kalle. Zum Vergleich ohne Offline: 3:08 h.

| Sitzungen | Filialleiter gekauft | aktive Spielzeit | Ersparnis | Dauer |
|---|---|---|---|---|
| 3 × 15 min | nein | 2:00 h | 36 % | 2,4 Tage |
| 3 × 15 min | ja | 1:54 h | 39 % | 2,1 Tage |
| 3 × 30 min | nein | 2:22 h | 24 % | 1,2 Tage |
| 3 × 30 min | ja | 2:30 h | 20 % | 1,5 Tage |
| 3 × 45 min | nein | 2:30 h | 20 % | 1,0 Tage |
| 3 × 45 min | ja | 2:15 h | 28 % | 1,0 Tage |

Je kürzer die Sitzungen, desto mehr spart Offline, weil auf jede Spielminute mehr Pause kommt.

## Wofür das Geld ausgegeben wird (Normal)
| Art | Käufe | Anteil Laden 1 | Laden 2 | Laden 3 |
|---|---|---|---|---|
| Preis | 137 | 45 % | 76 % | 26 % |
| Werkzeug | 9 | 6 % | 2 % | 7 % |
| Fleisch | 6 | 1 % | 1 % | 6 % |
| Theke | 7 | 3 % | 4 % | 3 % |
| Schale | 16 | 6 % | 1 % | 1 % |
| Training Kassierer | 48 | 2 % | 2 % | 16 % |
| Training Beleger | 55 | 8 % | 5 % | 37 % |
| Training Schneider | 54 | 28 % | 10 % | 3 % |

| Werkzeug | gekauft nach | Einnahmen direkt danach |
|---|---|---|
| Buttermesser | 0 min | +24 % |
| Stumpfes Küchenmesser | 8 min | +24 % |
| Brotmesser | 19 min | +18 % |
| Scharfes Dönermesser | 31 min | +23 % |
| Damaszener-Säbel | 65 min | +16 % |
| Elektromesser | 87 min | +21 % |
| Turbo-Kettensäge | 95 min | +18 % |
| Laserschneider | 159 min | +16 % |
| Plasma-Schwert | 178 min | +17 % |

## Start in jedem Laden (Normal)
| | erster Kauf | zehnter Kauf |
|---|---|---|
| Laden 1 | 28 s | 5,3 min |
| Laden 2 | 8 s | 3,0 min |
| Laden 3 | 20 s | 0,6 min |

## Gegenprobe mit dem echten Spiel
Ein Bot spielt das fertige Spielmodul mit einzelnen Handgriffen vom ersten Döner bis zum Ende.

| Spielertyp | Simulation mit Kalle | echtes Spiel | verkaufte Döner |
|---|---|---|---|
| Ideal | 3:12 h | 3:17 h | 28.761 |
| Normal | 3:08 h | 3:09 h | 31.039 |
| Gemütlich | 3:15 h | 3:17 h | 33.109 |
| Planlos | 4:15 h | 4:18 h | 44.581 |

## Annahmen der Simulation
- Freie Stationen macht der Spieler ganz. An einer besetzten Station zählt jeder Handgriff 0,33-fach.
- „Das Lohnendste“ ist die kleinste Summe aus Wartezeit und Amortisation. Die Stufen bis zur nächsten Preis-Verdopplung zählen dabei auch als Paket, weil das Spiel sie anzeigt.
- Die Fleischschale bringt online keine zählbaren Einnahmen. Die Typen „Normal“ und „Gemütlich“ kaufen sie nebenbei, sobald sie höchstens 20 Sekunden Einnahmen kostet.
- Personal wird eingestellt, sobald Person und Einarbeitung höchstens 150 Sekunden Einnahmen kosten. Direkt nach dem Einstellen von Beleger und Schneider sinken die Einnahmen, bis sie eingearbeitet sind.
- Ein Kauf gilt als sinnvoll, wenn bis zum Ladenziel mindestens ein Drittel des Preises zurückkommt. Der Typ „Ideal“ verlangt den vollen Preis und spart deshalb am Ende jedes Ladens länger (bis 13 Minuten).
- „Planlos“ kauft immer das Billigste, spart aber auf das Ladenziel, sobald es in 5 Minuten erreichbar ist.
