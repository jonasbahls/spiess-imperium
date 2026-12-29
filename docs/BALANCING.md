# Balancing

Erzeugt mit `npm run sim`. Simulation und Spiel benutzen dieselben Formeln und Werte aus `src/core/balance.ts`.

## Vorher: Werte aus dem Plan
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 27 min | 51 min | 62 min | **2:21 h** | 2:24 h | 2:25 h |
| Normal | 32 min | 49 min | 61 min | **2:21 h** | 2:24 h | 2:25 h |
| Gemütlich | 41 min | 51 min | 61 min | **2:33 h** | 2:36 h | 2:37 h |
| Planlos | 37 min | 73 min | 108 min | **3:39 h** | 3:43 h | 3:45 h |

## Nachher: gültige Werte
| Spielertyp | Laden 1 | Laden 2 | Laden 3 | Gesamt | mit Kalle, gekontert | mit Kalle, nie gekontert |
|---|---|---|---|---|---|---|
| Ideal | 30 min | 71 min | 76 min | **2:57 h** | 3:01 h | 3:02 h |
| Normal | 36 min | 74 min | 73 min | **3:03 h** | 3:06 h | 3:08 h |
| Gemütlich | 44 min | 77 min | 74 min | **3:15 h** | 3:19 h | 3:20 h |
| Planlos | 41 min | 109 min | 107 min | **4:17 h** | 4:22 h | 4:24 h |

## Einzelne Vorgaben (Spieler „Normal“, ohne Kalle)
| Vorgabe | Soll | vorher | nachher |
|---|---|---|---|
| Erster Kauf (Normal) | etwa 30 s | 28 s | 28 s |
| Käufe in den ersten 5 Minuten | etwa 9 | 9 | 9 |
| Kassierer | 9 ± 5 min | 7,2 min | 8,5 min |
| Beleger | 19 ± 5 min | 16,5 min | 17,6 min |
| Schneider | 27 ± 5 min | 28,8 min | 30,1 min |
| Längste Zeit ohne Kauf | etwa 5 min | 5,5 min | 5,0 min |
| Werkzeuge vor dem Ende | 10 von 10 | 10 von 10 | 10 von 10 |

## Geänderte Werte
Nur Kosten und Ziele, keine Spielregeln.

| Wert | vorher | nachher |
|---|---|---|
| Stumpfes Küchenmesser | 50 € | 54 € |
| Brotmesser | 480 € | 600 € |
| Scharfes Dönermesser | 1.800 € | 3.700 € |
| Damaszener-Säbel | 54.000 € | 110.000 € |
| Elektromesser | 135.000 € | 200.000 € |
| Laserschneider | 19.000.000 € | 29.000.000 € |
| Plasma-Schwert | 95.000.000 € | 100.000.000 € |
| Kassierer einstellen | 140 € | 220 € |
| Beleger einstellen | 420 € | 520 € |
| Schneider einstellen | 1.800 € | 2.000 € |
| Laden 1: Startkosten Training | 36 € | 40 € |
| Laden 1: Ziel | 10.000 € | 14.000 € |
| Laden 2: Startkosten Preis-Stufe | 54 € | 65 € |
| Laden 2: Startkosten Training | 325 € | 900 € |
| Laden 2: Ziel | 7.000.000 € | 5.300.000 € |
| Laden 3: Startkosten Preis-Stufe | 950 € | 1.500 € |
| Laden 3: Startkosten Training | 5.700 € | 4.700 € |
| Laden 3: Ziel | 950.000.000 € | 860.000.000 € |

## Offline
Spieler „Normal“ mit drei Sitzungen am Tag, Pausen 4,5, 6,5 und 11,5 Stunden, mit Kalle. Zum Vergleich ohne Offline: 3:06 h.

| Sitzungen | Filialleiter gekauft | aktive Spielzeit | Ersparnis | Dauer |
|---|---|---|---|---|
| 3 × 15 min | nein | 1:45 h | 44 % | 2,1 Tage |
| 3 × 15 min | ja | 1:30 h | 52 % | 1,9 Tage |
| 3 × 30 min | nein | 2:23 h | 23 % | 1,2 Tage |
| 3 × 30 min | ja | 2:00 h | 36 % | 1,2 Tage |
| 3 × 45 min | nein | 2:15 h | 28 % | 1,0 Tage |
| 3 × 45 min | ja | 2:15 h | 28 % | 1,0 Tage |

Bei sehr kurzen Sitzungen (15 Minuten) spart Offline mehr als 40 %, weil auf jede Spielminute mehr Pause kommt.

## Wofür das Geld ausgegeben wird (Normal)
| Art | Käufe | Anteil Laden 1 | Laden 2 | Laden 3 |
|---|---|---|---|---|
| Preis | 137 | 35 % | 49 % | 48 % |
| Werkzeug | 9 | 18 % | 14 % | 7 % |
| Training Kassierer | 48 | 8 % | 8 % | 14 % |
| Training Beleger | 56 | 28 % | 26 % | 30 % |
| Training Schneider | 37 | 12 % | 3 % | 0 % |

| Werkzeug | gekauft nach | Einnahmen direkt danach |
|---|---|---|
| Buttermesser | 0 min | +24 % |
| Stumpfes Küchenmesser | 6 min | +23 % |
| Brotmesser | 21 min | +18 % |
| Scharfes Dönermesser | 32 min | +21 % |
| Damaszener-Säbel | 66 min | +20 % |
| Elektromesser | 81 min | +21 % |
| Turbo-Kettensäge | 104 min | +15 % |
| Laserschneider | 152 min | +15 % |
| Plasma-Schwert | 161 min | +15 % |

## Start in jedem Laden (Normal)
| | erster Kauf | zehnter Kauf |
|---|---|---|
| Laden 1 | 28 s | 5,3 min |
| Laden 2 | 5 s | 1,8 min |
| Laden 3 | 1 s | 0,3 min |

## Gegenprobe mit dem echten Spiel
Ein Bot spielt das fertige Spielmodul mit einzelnen Handgriffen vom ersten Döner bis zum Ende.

| Spielertyp | Simulation mit Kalle | echtes Spiel | verkaufte Döner |
|---|---|---|---|
| Ideal | 3:01 h | 3:12 h | 15.625 |
| Normal | 3:06 h | 3:12 h | 20.737 |
| Gemütlich | 3:19 h | 3:24 h | 20.684 |
| Planlos | 4:22 h | 4:27 h | 26.946 |

## Annahmen der Simulation
- Freie Stationen macht der Spieler ganz. An einer besetzten Station zählt jeder Handgriff 0,33-fach.
- „Das Lohnendste“ ist die kleinste Summe aus Wartezeit und Amortisation. Die Stufen bis zur nächsten Preis-Verdopplung zählen dabei auch als Paket, weil das Spiel sie anzeigt.
- Personal wird eingestellt, sobald Person und Einarbeitung höchstens 150 Sekunden Einnahmen kosten. Direkt nach dem Einstellen von Beleger und Schneider sinken die Einnahmen, bis sie eingearbeitet sind.
- Ein Kauf gilt als sinnvoll, wenn bis zum Ladenziel mindestens ein Drittel des Preises zurückkommt. Der Typ „Ideal“ verlangt den vollen Preis und spart deshalb am Ende jedes Ladens länger (bis 19 Minuten).
- „Planlos“ kauft immer das Billigste, spart aber auf das Ladenziel, sobald es in 5 Minuten erreichbar ist.
