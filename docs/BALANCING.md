# Balancing

Erzeugt mit `npm run sim`. Alle Tabellen rechnen mit den heutigen Spielertypen: Halten schafft 4 Schnitte pro Sekunde. Simulation und Spiel benutzen dieselben Formeln und Werte aus `src/core/balance.ts`.

## Vorher: Werte aus dem Plan
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 26 min | 50 min | 62 min | **2:18 h** | 2:20 h | 2:22 h |
| Normal | 31 min | 48 min | 60 min | **2:19 h** | 2:22 h | 2:23 h |
| Gemütlich | 37 min | 50 min | 60 min | **2:28 h** | 2:30 h | 2:31 h |
| Planlos | 36 min | 72 min | 107 min | **3:36 h** | 3:40 h | 3:42 h |

## Version 1.0
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 29 min | 68 min | 75 min | **2:52 h** | 2:56 h | 2:57 h |
| Normal | 35 min | 72 min | 73 min | **3:00 h** | 3:04 h | 3:05 h |
| Gemütlich | 41 min | 75 min | 73 min | **3:09 h** | 3:13 h | 3:14 h |
| Planlos | 39 min | 110 min | 106 min | **4:15 h** | 4:21 h | 4:23 h |

## Jetzt: Version 1.3 mit Halten und Wischen, Rausch, Goldenem Döner, Aufträgen und Chef-Bestellungen
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 21 min | 49 min | 91 min | **2:41 h** | 2:45 h | 2:46 h |
| Normal | 26 min | 56 min | 87 min | **2:49 h** | 2:53 h | 2:54 h |
| Gemütlich | 30 min | 61 min | 100 min | **3:11 h** | 3:15 h | 3:16 h |
| Planlos | 31 min | 81 min | 134 min | **4:05 h** | 4:10 h | 4:12 h |

## Einzelne Vorgaben (Spieler „Normal“, ohne Kalle)
| Vorgabe | Soll | Plan | Version 1.0 | jetzt |
|---|---|---|---|---|
| Erster Kauf (Normal) | 10 bis 30 s | 27 s | 27 s | 15 s |
| Käufe in den ersten 5 Minuten | 8 bis 13 | 9 | 9 | 11 |
| Kassierer | 3 ± 1,5 min | 6,9 min | 8,2 min | 2,9 min |
| Beleger | 6,5 ± 2 min | 15,8 min | 16,8 min | 6,4 min |
| Schneider | 12 ± 3 min | 27,9 min | 29,7 min | 12,1 min |
| Längste Zeit ohne Kauf | etwa 5 min | 5,5 min | 5,0 min | 4,9 min |
| Werkzeuge vor dem Ende | 10 von 10 | 10 von 10 | 10 von 10 | 10 von 10 |

## Geänderte Werte
Kosten und Ziele. Die neuen Verbesserungen bringen viel Geld, deshalb sind vor allem die Ziele gestiegen.

| Wert | Plan | Version 1.0 | jetzt |
|---|---|---|---|
| Stumpfes Küchenmesser | 50 € | 54 € | 120 € |
| Brotmesser | 480 € | 600 € | 280 € |
| Scharfes Dönermesser | 1.800 € | 3.700 € | 10.000 € |
| Damaszener-Säbel | 54.000 € | 110.000 € | 20.000 € |
| Elektromesser | 135.000 € | 200.000 € | 7.000.000 € |
| Turbo-Kettensäge | 1.100.000 € | 1.100.000 € | 14.000.000 € |
| Laserschneider | 19.000.000 € | 29.000.000 € | 1.400.000.000 € |
| Plasma-Schwert | 95.000.000 € | 100.000.000 € | 3.300.000.000 € |
| Kassierer einstellen | 140 € | 220 € | 99 € |
| Beleger einstellen | 420 € | 520 € | 270 € |
| Schneider einstellen | 1.800 € | 2.000 € | 540 € |
| Laden 1: Startkosten Training | 36 € | 40 € | 210 € |
| Laden 1: Ziel | 10.000 € | 14.000 € | 280.000 € |
| Laden 2: Startkosten Preis-Stufe | 54 € | 65 € | 630 € |
| Laden 2: Startkosten Training | 325 € | 900 € | 22.000 € |
| Laden 2: Ziel | 7.000.000 € | 5.300.000 € | 60.000.000 € |
| Laden 3: Startkosten Preis-Stufe | 950 € | 1.500 € | 6.100 € |
| Laden 3: Startkosten Training | 5.700 € | 4.700 € | 740.000 € |
| Laden 3: Ziel | 950.000.000 € | 860.000.000 € | 28.000.000.000 € |

## Neue Verbesserungen
- **Fleisch:** jede Sorte hebt den Preis um 20 % und bleibt beim Ladenwechsel. Tiefkühl-Spieß 55 € (ab Laden 1), Frisches Hähnchen 320 € (ab Laden 1), Kalb vom Metzger 6.000 € (ab Laden 2), Bio-Weiderind 15.000.000 € (ab Laden 2), Dry-Aged-Rind 940.000.000 € (ab Laden 3), Wagyu-Spieß 3.300.000.000 € (ab Laden 3).
- **Fleischschale:** ab dem Kassierer, je Stufe 2 Plätze mehr, und der Schneider schneidet pro Durchgang eine halbe Portion mehr. Startet in jedem Laden neu.
- **Theke:** ab dem Beleger, je Stufe machen Beleger und Kassierer pro Durchgang einen Döner mehr, wirklich gleichzeitig. Startet in jedem Laden neu.

| Ausbau | Kosten je Stufe |
|---|---|
| Fleischschale, Laden 1 | 690 €, 1.725 €, 4.313 €, 10.781 €, 26.953 €, 67.383 € |
| Theke, Laden 1 | 1.800 €, 10.800 €, 64.800 € |
| Fleischschale, Laden 2 | 1.500 €, 3.750 €, 9.375 €, 23.438 €, 58.594 €, 146.484 € |
| Theke, Laden 2 | 2.300 €, 13.800 €, 82.800 € |
| Fleischschale, Laden 3 | 9.000.000 €, 22.500.000 €, 56.250.000 €, 140.625.000 €, 351.562.500 €, 878.906.250 € |
| Theke, Laden 3 | 190.000 €, 1.140.000 €, 6.840.000 € |

## Umzug
Das Personal behält die Hälfte seiner Trainingsstufen (aufgerundet). Dazu gibt es Startgeld (20 Sekunden der bisherigen eigenen Einnahmen) und eine Große Eröffnung: 3 Minuten zählen alle Verkäufe 2-fach.

## Boni
- **Dönerrausch:** 15 Sekunden zählt jeder Verkauf 3-fach. Die Leiste füllt sich in 180 Sekunden von selbst, beim Spielen schneller.
- **Goldener Döner:** alle 100 bis 200 Sekunden. 45 % Geld (45 s Einnahmen), 25 % Gratis-Rausch, 20 % Happy Hour (30 s doppelt), 10 % Jackpot (180 s Einnahmen).
- **Aufträge:** Belohnung 25 Sekunden Einnahmen.
- **Chef-Bestellungen:** ab dem Beleger, je 1,5 Sekunden Einnahmen, mit Serie bis zum 3-Fachen.

## Offline
Spieler „Normal“ mit drei Sitzungen am Tag, Pausen 4,5, 6,5 und 11,5 Stunden, mit Kalle. Zum Vergleich ohne Offline: 2:53 h.

| Sitzungen | Filialleiter gekauft | aktive Spielzeit | Ersparnis | Dauer |
|---|---|---|---|---|
| 3 × 15 min | nein | 1:45 h | 39 % | 2,1 Tage |
| 3 × 15 min | ja | 1:30 h | 48 % | 1,9 Tage |
| 3 × 30 min | nein | 2:15 h | 22 % | 1,2 Tage |
| 3 × 30 min | ja | 2:00 h | 30 % | 1,2 Tage |
| 3 × 45 min | nein | 2:15 h | 22 % | 1,0 Tage |
| 3 × 45 min | ja | 2:00 h | 31 % | 0,5 Tage |

Je kürzer die Sitzungen, desto mehr spart Offline, weil auf jede Spielminute mehr Pause kommt.

## Wofür das Geld ausgegeben wird (Normal)
| Art | Käufe | Anteil Laden 1 | Laden 2 | Laden 3 |
|---|---|---|---|---|
| Preis | 158 | 38 % | 32 % | 43 % |
| Werkzeug | 9 | 5 % | 14 % | 8 % |
| Fleisch | 6 | 0 % | 10 % | 7 % |
| Theke | 8 | 6 % | 0 % | 0 % |
| Schale | 14 | 8 % | 0 % | 0 % |
| Training Kassierer | 32 | 8 % | 13 % | 13 % |
| Training Beleger | 36 | 17 % | 29 % | 28 % |
| Training Schneider | 23 | 17 % | 2 % | 0 % |

| Werkzeug | gekauft nach | Einnahmen direkt danach |
|---|---|---|
| Buttermesser | 0 min | +24 % |
| Stumpfes Küchenmesser | 7 min | +19 % |
| Brotmesser | 12 min | +24 % |
| Scharfes Dönermesser | 19 min | +24 % |
| Damaszener-Säbel | 27 min | +19 % |
| Elektromesser | 58 min | +18 % |
| Turbo-Kettensäge | 76 min | +15 % |
| Laserschneider | 138 min | +16 % |
| Plasma-Schwert | 148 min | +15 % |

## Start in jedem Laden (Normal)
| | erster Kauf | zehnter Kauf |
|---|---|---|
| Laden 1 | 15 s | 4,4 min |
| Laden 2 | 0 s | 0,0 min |
| Laden 3 | 0 s | 0,0 min |

## Gegenprobe mit dem echten Spiel
Ein Bot spielt das fertige Spielmodul mit einzelnen Handgriffen vom ersten Döner bis zum Ende.

| Spielertyp | Simulation mit Kalle | echtes Spiel | verkaufte Döner |
|---|---|---|---|
| Ideal | 2:45 h | 2:52 h | 40.708 |
| Normal | 2:53 h | 3:02 h | 48.414 |
| Gemütlich | 3:15 h | 3:21 h | 49.760 |
| Planlos | 4:10 h | 4:12 h | 70.086 |

## Annahmen der Simulation
- Freie Stationen macht der Spieler ganz. An einer besetzten Station zählt jeder Handgriff 0,33-fach.
- „Das Lohnendste“ ist die kleinste Summe aus Wartezeit und Amortisation. Die Stufen bis zur nächsten Preis-Verdopplung zählen dabei auch als Paket, weil das Spiel sie anzeigt.
- Rausch, Goldener Döner, Aufträge und Chef-Bestellungen zählen in der Simulation als mittlerer Zuschlag. Die Gegenprobe mit dem Bot spielt sie einzeln.
- Personal wird eingestellt, sobald Person und Einarbeitung höchstens 150 Sekunden Einnahmen kosten. Direkt nach dem Einstellen von Beleger und Schneider sinken die Einnahmen, bis sie eingearbeitet sind.
- Ein Kauf gilt als sinnvoll, wenn bis zum Ladenziel mindestens ein Drittel des Preises zurückkommt. Der Typ „Ideal“ verlangt den vollen Preis und spart deshalb am Ende jedes Ladens länger (bis 17 Minuten).
- „Planlos“ kauft immer das Billigste, spart aber auf das Ladenziel, sobald es in 5 Minuten erreichbar ist.
