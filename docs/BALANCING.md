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

## Jetzt: Version 1.5 mit Döner-Duell, Halten und Wischen, Rausch, Goldenem Döner, Aufträgen und Chef-Bestellungen
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 20 min | 53 min | 94 min | **2:47 h** | 2:51 h | 2:52 h |
| Normal | 24 min | 54 min | 89 min | **2:46 h** | 2:50 h | 2:51 h |
| Gemütlich | 28 min | 61 min | 92 min | **3:01 h** | 3:05 h | 3:06 h |
| Planlos | 29 min | 86 min | 139 min | **4:13 h** | 4:19 h | 4:21 h |

## Einzelne Vorgaben (Spieler „Normal“, ohne Kalle)
| Vorgabe | Soll | Plan | Version 1.0 | jetzt |
|---|---|---|---|---|
| Erster Kauf (Normal) | 10 bis 30 s | 27 s | 27 s | 15 s |
| Käufe in den ersten 5 Minuten | 8 bis 13 | 9 | 9 | 11 |
| Kassierer | 3 ± 1,5 min | 6,9 min | 8,2 min | 2,9 min |
| Beleger | 6,5 ± 2 min | 15,8 min | 16,8 min | 6,3 min |
| Schneider | 12 ± 3 min | 27,9 min | 29,7 min | 11,2 min |
| Längste Zeit ohne Kauf | etwa 5 min | 5,5 min | 5,0 min | 5,2 min |
| Werkzeuge vor dem Ende | 10 von 10 | 10 von 10 | 10 von 10 | 10 von 10 |

## Geänderte Werte
Kosten und Ziele. Die neuen Verbesserungen bringen viel Geld, deshalb sind vor allem die Ziele gestiegen.

| Wert | Plan | Version 1.0 | jetzt |
|---|---|---|---|
| Stumpfes Küchenmesser | 50 € | 54 € | 120 € |
| Brotmesser | 480 € | 600 € | 280 € |
| Scharfes Dönermesser | 1.800 € | 3.700 € | 10.000 € |
| Damaszener-Säbel | 54.000 € | 110.000 € | 20.000 € |
| Elektromesser | 135.000 € | 200.000 € | 8.500.000 € |
| Turbo-Kettensäge | 1.100.000 € | 1.100.000 € | 17.000.000 € |
| Laserschneider | 19.000.000 € | 29.000.000 € | 1.800.000.000 € |
| Plasma-Schwert | 95.000.000 € | 100.000.000 € | 4.000.000.000 € |
| Kassierer einstellen | 140 € | 220 € | 99 € |
| Beleger einstellen | 420 € | 520 € | 270 € |
| Schneider einstellen | 1.800 € | 2.000 € | 540 € |
| Laden 1: Startkosten Training | 36 € | 40 € | 210 € |
| Laden 1: Ziel | 10.000 € | 14.000 € | 350.000 € |
| Laden 2: Startkosten Preis-Stufe | 54 € | 65 € | 690 € |
| Laden 2: Startkosten Training | 325 € | 900 € | 24.000 € |
| Laden 2: Ziel | 7.000.000 € | 5.300.000 € | 72.000.000 € |
| Laden 3: Startkosten Preis-Stufe | 950 € | 1.500 € | 6.800 € |
| Laden 3: Startkosten Training | 5.700 € | 4.700 € | 800.000 € |
| Laden 3: Ziel | 950.000.000 € | 860.000.000 € | 32.000.000.000 € |

## Neue Verbesserungen
- **Fleisch:** jede Sorte hebt den Preis um 20 % und bleibt beim Ladenwechsel. Tiefkühl-Spieß 55 € (ab Laden 1), Frisches Hähnchen 320 € (ab Laden 1), Kalb vom Metzger 6.000 € (ab Laden 2), Bio-Weiderind 18.000.000 € (ab Laden 2), Dry-Aged-Rind 1.200.000.000 € (ab Laden 3), Wagyu-Spieß 4.000.000.000 € (ab Laden 3).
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
- **Döner-Duell:** alle 5 bis 8 Minuten, Sieg bringt 4 Minuten Einnahmen, gerechnet mit jedem zweiten Sieg. Kalle startet mit 26 Sekunden, nach einem Sieg 8 % schneller, nach einer Niederlage entsprechend langsamer.
- **Chef-Bestellungen:** ab dem Beleger, je 5 Sekunden Einnahmen, mit Serie bis zum 3-Fachen.

## Offline
Spieler „Normal“ mit drei Sitzungen am Tag, Pausen 4,5, 6,5 und 11,5 Stunden, mit Kalle. Zum Vergleich ohne Offline: 2:50 h.

| Sitzungen | Filialleiter gekauft | aktive Spielzeit | Ersparnis | Dauer |
|---|---|---|---|---|
| 3 × 15 min | nein | 1:45 h | 38 % | 2,1 Tage |
| 3 × 15 min | ja | 1:30 h | 47 % | 1,9 Tage |
| 3 × 30 min | nein | 2:20 h | 18 % | 1,2 Tage |
| 3 × 30 min | ja | 1:50 h | 36 % | 1,0 Tage |
| 3 × 45 min | nein | 2:15 h | 21 % | 1,0 Tage |
| 3 × 45 min | ja | 2:15 h | 21 % | 1,0 Tage |

Je kürzer die Sitzungen, desto mehr spart Offline, weil auf jede Spielminute mehr Pause kommt.

## Wofür das Geld ausgegeben wird (Normal)
| Art | Käufe | Anteil Laden 1 | Laden 2 | Laden 3 |
|---|---|---|---|---|
| Preis | 159 | 28 % | 32 % | 43 % |
| Werkzeug | 9 | 3 % | 15 % | 9 % |
| Fleisch | 6 | 0 % | 11 % | 8 % |
| Theke | 8 | 4 % | 0 % | 0 % |
| Schale | 14 | 5 % | 0 % | 0 % |
| Training Kassierer | 33 | 11 % | 12 % | 12 % |
| Training Beleger | 37 | 24 % | 28 % | 27 % |
| Training Schneider | 24 | 24 % | 2 % | 0 % |

| Werkzeug | gekauft nach | Einnahmen direkt danach |
|---|---|---|
| Buttermesser | 0 min | +24 % |
| Stumpfes Küchenmesser | 7 min | +19 % |
| Brotmesser | 11 min | +24 % |
| Scharfes Dönermesser | 17 min | +21 % |
| Damaszener-Säbel | 25 min | +15 % |
| Elektromesser | 52 min | +17 % |
| Turbo-Kettensäge | 71 min | +15 % |
| Laserschneider | 134 min | +16 % |
| Plasma-Schwert | 147 min | +15 % |

## Start in jedem Laden (Normal)
| | erster Kauf | zehnter Kauf |
|---|---|---|
| Laden 1 | 15 s | 4,4 min |
| Laden 2 | 0 s | 0,0 min |
| Laden 3 | 0 s | 0,0 min |

## Gegenprobe mit dem echten Spiel
Ein Bot spielt das fertige Spielmodul mit einzelnen Handgriffen vom ersten Döner bis zum Ende.

| Spielertyp | Simulation mit Kalle | echtes Spiel | verkaufte Döner | Duelle gewonnen |
|---|---|---|---|---|
| Ideal | 2:51 h | 3:01 h | 44.340 | 13 von 26 |
| Normal | 2:50 h | 2:53 h | 49.279 | 13 von 25 |
| Gemütlich | 3:05 h | 3:07 h | 53.910 | 14 von 27 |
| Planlos | 4:19 h | 4:20 h | 74.182 | 20 von 37 |

## Annahmen der Simulation
- Freie Stationen macht der Spieler ganz. An einer besetzten Station zählt jeder Handgriff 0,33-fach.
- „Das Lohnendste“ ist die kleinste Summe aus Wartezeit und Amortisation. Die Stufen bis zur nächsten Preis-Verdopplung zählen dabei auch als Paket, weil das Spiel sie anzeigt.
- Rausch, Goldener Döner, Aufträge und Chef-Bestellungen zählen in der Simulation als mittlerer Zuschlag. Die Gegenprobe mit dem Bot spielt sie einzeln.
- Personal wird eingestellt, sobald Person und Einarbeitung höchstens 150 Sekunden Einnahmen kosten. Direkt nach dem Einstellen von Beleger und Schneider sinken die Einnahmen, bis sie eingearbeitet sind.
- Ein Kauf gilt als sinnvoll, wenn bis zum Ladenziel mindestens ein Drittel des Preises zurückkommt. Der Typ „Ideal“ verlangt den vollen Preis und spart deshalb am Ende jedes Ladens länger (bis 20 Minuten).
- „Planlos“ kauft immer das Billigste, spart aber auf das Ladenziel, sobald es in 5 Minuten erreichbar ist.
