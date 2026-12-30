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

## Jetzt: Version 1.7 mit Döner-Duell, Halten und Wischen, Rausch, Goldenem Döner, Aufträgen und Chef-Bestellungen
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 20 min | 24 min | 38 min | **1:22 h** | 1:23 h | 1:24 h |
| Normal | 24 min | 26 min | 35 min | **1:24 h** | 1:25 h | 1:26 h |
| Gemütlich | 28 min | 24 min | 36 min | **1:28 h** | 1:29 h | 1:30 h |
| Planlos | 32 min | 39 min | 61 min | **2:12 h** | 2:15 h | 2:16 h |

## Einzelne Vorgaben (Spieler „Normal“, ohne Kalle)
| Vorgabe | Soll | Plan | Version 1.0 | jetzt |
|---|---|---|---|---|
| Erster Kauf (Normal) | 10 bis 30 s | 27 s | 27 s | 15 s |
| Käufe in den ersten 5 Minuten | 8 bis 13 | 9 | 9 | 11 |
| Kassierer | 3 ± 1,5 min | 6,9 min | 8,2 min | 2,9 min |
| Beleger | 6,5 ± 2 min | 15,8 min | 16,8 min | 6,3 min |
| Schneider | 12 ± 3 min | 27,9 min | 29,7 min | 11,2 min |
| Längste Zeit ohne Kauf | etwa 5 min | 5,5 min | 5,0 min | 2,3 min |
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
| Laserschneider | 19.000.000 € | 29.000.000 € | 5.000.000.000 € |
| Plasma-Schwert | 95.000.000 € | 100.000.000 € | 15.000.000.000 € |
| Kassierer einstellen | 140 € | 220 € | 99 € |
| Beleger einstellen | 420 € | 520 € | 270 € |
| Schneider einstellen | 1.800 € | 2.000 € | 540 € |
| Laden 1: Startkosten Training | 36 € | 40 € | 210 € |
| Laden 1: Ziel | 10.000 € | 14.000 € | 350.000 € |
| Laden 2: Startkosten Preis-Stufe | 54 € | 65 € | 520 € |
| Laden 2: Startkosten Training | 325 € | 900 € | 29.000 € |
| Laden 2: Ziel | 7.000.000 € | 5.300.000 € | 72.000.000 € |
| Laden 3: Startkosten Preis-Stufe | 950 € | 1.500 € | 5.100 € |
| Laden 3: Startkosten Training | 5.700 € | 4.700 € | 950.000 € |
| Laden 3: Ziel | 950.000.000 € | 860.000.000 € | 300.000.000.000 € |

## Neue Verbesserungen
- **Fleisch:** jede Sorte hebt den Preis um 20 % und bleibt beim Ladenwechsel. Tiefkühl-Spieß 55 € (ab Laden 1), Frisches Hähnchen 320 € (ab Laden 1), Kalb vom Metzger 6.000 € (ab Laden 2), Bio-Weiderind 18.000.000 € (ab Laden 2), Dry-Aged-Rind 3.000.000.000 € (ab Laden 3), Wagyu-Spieß 12.000.000.000 € (ab Laden 3).
- **Fleischschale:** ab dem Kassierer, je Stufe 1 Platz mehr, und der Schneider schneidet pro Durchgang eine Viertelportion mehr. Startet in jedem Laden neu.
- **Theke:** ab dem Beleger, je Stufe schaffen Beleger und Kassierer ein Viertel der Grundleistung mehr. Alle 4 Stufen kommt ein Brett dazu, auf dem wirklich gleichzeitig ein weiterer Döner entsteht.
- **Kollegen:** sobald alle drei Stationen besetzt sind, bis zu 1, 3, 4 weitere je Station in Laden 1, 2 und 3. Jeder leistet so viel wie der erste. Sie bleiben beim Umzug im alten Laden.
- **Stufen:** 8, 16, 20 in Laden 1, 2 und 3, für Schale und Theke gleich. Startet in jedem Laden neu.

| Ausbau | Kosten je Stufe |
|---|---|
| Fleischschale, Laden 1 | 500 €, 1.000 €, 2.000 €, 4.000 €, 8.000 €, 16.000 €, 32.000 €, 64.000 € |
| Theke, Laden 1 | 750 €, 1.500 €, 3.000 €, 6.000 €, 12.000 €, 24.000 €, 48.000 €, 96.000 € |
| Kollege je Station, Laden 1 | 8.000 € |
| Fleischschale, Laden 2 | 500 €, 1.000 €, 2.000 €, 4.000 €, 8.000 €, 16.000 €, 32.000 €, 64.000 €, 128.000 €, 256.000 €, 512.000 €, 1.024.000 €, 2.048.000 €, 4.096.000 €, 8.192.000 €, 16.384.000 € |
| Theke, Laden 2 | 600 €, 1.200 €, 2.400 €, 4.800 €, 9.600 €, 19.200 €, 38.400 €, 76.800 €, 153.600 €, 307.200 €, 614.400 €, 1.228.800 €, 2.457.600 €, 4.915.200 €, 9.830.400 €, 19.660.800 € |
| Kollege je Station, Laden 2 | 25.000 €, 500.000 €, 10.000.000 € |
| Fleischschale, Laden 3 | 50.000 €, 100.000 €, 200.000 €, 400.000 €, 800.000 €, 1.600.000 €, 3.200.000 €, 6.400.000 €, 12.800.000 €, 25.600.000 €, 51.200.000 €, 102.400.000 €, 204.800.000 €, 409.600.000 €, 819.200.000 €, 1.638.400.000 €, 3.276.800.000 €, 6.553.600.000 €, 13.107.200.000 €, 26.214.400.000 € |
| Theke, Laden 3 | 45.000 €, 90.000 €, 180.000 €, 360.000 €, 720.000 €, 1.440.000 €, 2.880.000 €, 5.760.000 €, 11.520.000 €, 23.040.000 €, 46.080.000 €, 92.160.000 €, 184.320.000 €, 368.640.000 €, 737.280.000 €, 1.474.560.000 €, 2.949.120.000 €, 5.898.240.000 €, 11.796.480.000 €, 23.592.960.000 € |
| Kollege je Station, Laden 3 | 700.000 €, 14.000.000 €, 280.000.000 €, 5.600.000.000 € |

## Umzug
Das Personal behält die Hälfte seiner Trainingsstufen (aufgerundet). Dazu gibt es Startgeld (20 Sekunden der bisherigen eigenen Einnahmen) und eine Große Eröffnung: 3 Minuten zählen alle Verkäufe 2-fach.

## Boni
- **Dönerrausch:** 15 Sekunden zählt jeder Verkauf 3-fach. Die Leiste füllt sich in 180 Sekunden von selbst, beim Spielen schneller.
- **Goldener Döner:** alle 100 bis 200 Sekunden. 45 % Geld (45 s Einnahmen), 25 % Gratis-Rausch, 20 % Happy Hour (30 s doppelt), 10 % Jackpot (180 s Einnahmen).
- **Aufträge:** Belohnung 25 Sekunden Einnahmen.
- **Döner-Duell:** alle 5 bis 8 Minuten, Sieg bringt 4 Minuten Einnahmen, gerechnet mit jedem zweiten Sieg. Kalle startet mit 26 Sekunden, nach einem Sieg 8 % schneller, nach einer Niederlage entsprechend langsamer.
- **Chef-Bestellungen:** ab dem Beleger, je 5 Sekunden Einnahmen, mit Serie bis zum 3-Fachen.

## Offline
Spieler „Normal“ mit drei Sitzungen am Tag, Pausen 4,5, 6,5 und 11,5 Stunden, mit Kalle. Zum Vergleich ohne Offline: 1:25 h.

| Sitzungen | Filialleiter gekauft | aktive Spielzeit | Ersparnis | Dauer |
|---|---|---|---|---|
| 3 × 15 min | nein | 1:00 h | 30 % | 1,2 Tage |
| 3 × 15 min | ja | 0:53 h | 38 % | 1,0 Tage |
| 3 × 30 min | nein | 1:08 h | 21 % | 0,5 Tage |
| 3 × 30 min | ja | 1:04 h | 25 % | 0,5 Tage |
| 3 × 45 min | nein | 1:30 h | -6 % | 0,5 Tage |
| 3 × 45 min | ja | 1:30 h | -6 % | 0,5 Tage |

Je kürzer die Sitzungen, desto mehr spart Offline, weil auf jede Spielminute mehr Pause kommt.

## Wofür das Geld ausgegeben wird (Normal)
| Art | Käufe | Anteil Laden 1 | Laden 2 | Laden 3 |
|---|---|---|---|---|
| Preis | 169 | 28 % | 22 % | 43 % |
| Werkzeug | 9 | 3 % | 14 % | 6 % |
| Fleisch | 6 | 0 % | 10 % | 4 % |
| Theke | 40 | 14 % | 5 % | 13 % |
| Schale | 32 | 9 % | 2 % | 0 % |
| Training Kassierer | 36 | 7 % | 9 % | 9 % |
| Training Beleger | 40 | 16 % | 21 % | 20 % |
| Training Schneider | 26 | 16 % | 4 % | 0 % |
| Kollege Kassierer | 8 | 2 % | 6 % | 2 % |
| Kollege Beleger | 8 | 2 % | 6 % | 2 % |
| Kollege Schneider | 7 | 2 % | 0 % | 2 % |

| Werkzeug | gekauft nach | Einnahmen direkt danach |
|---|---|---|
| Buttermesser | 0 min | +24 % |
| Stumpfes Küchenmesser | 7 min | +19 % |
| Brotmesser | 11 min | +24 % |
| Scharfes Dönermesser | 18 min | +21 % |
| Damaszener-Säbel | 25 min | +15 % |
| Elektromesser | 45 min | +15 % |
| Turbo-Kettensäge | 48 min | +16 % |
| Laserschneider | 75 min | +15 % |
| Plasma-Schwert | 78 min | +15 % |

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
| Ideal | 1:23 h | 1:21 h | 80.172 | 7 von 12 |
| Normal | 1:25 h | 1:24 h | 89.066 | 7 von 12 |
| Gemütlich | 1:29 h | 1:26 h | 110.581 | 7 von 12 |
| Planlos | 2:15 h | 2:18 h | 151.510 | 10 von 20 |

## Annahmen der Simulation
- Freie Stationen macht der Spieler ganz. An einer besetzten Station zählt jeder Handgriff 0,33-fach.
- „Das Lohnendste“ ist die kleinste Summe aus Wartezeit und Amortisation. Die Stufen bis zur nächsten Preis-Verdopplung zählen dabei auch als Paket, weil das Spiel sie anzeigt.
- Rausch, Goldener Döner, Aufträge und Chef-Bestellungen zählen in der Simulation als mittlerer Zuschlag. Die Gegenprobe mit dem Bot spielt sie einzeln.
- Personal wird eingestellt, sobald Person und Einarbeitung höchstens 150 Sekunden Einnahmen kosten. Direkt nach dem Einstellen von Beleger und Schneider sinken die Einnahmen, bis sie eingearbeitet sind.
- Ein Kauf gilt als sinnvoll, wenn bis zum Ladenziel mindestens ein Drittel des Preises zurückkommt. Der Typ „Ideal“ verlangt den vollen Preis und spart deshalb am Ende jedes Ladens länger (bis 3 Minuten).
- „Planlos“ kauft immer das Billigste, spart aber auf das Ladenziel, sobald es in 5 Minuten erreichbar ist.
