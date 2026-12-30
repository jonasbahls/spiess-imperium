# Spieß Imperium

Incremental Game rund um eine Dönerbude, auf Deutsch, für iPhone und iPad. Vom klapprigen Imbisswagen zum Dönerkönig in 3 bis 4 Stunden.

**Spielen:** https://jonasbahls.github.io/spiess-imperium/ (in Safari öffnen, dann **Teilen > Zum Home-Bildschirm**)

Jede Änderung auf `main` wird automatisch getestet und veröffentlicht.

## Auf dem eigenen Rechner starten
[Node.js](https://nodejs.org) 22 installieren, dann im Projektordner:

    npm install
    npm run dev

Tests: `npm test`. Balancing-Bericht neu erzeugen: `npm run sim`.

## Aufbau
- `src/core/balance.ts`: alle Werte und Formeln, gemeinsam für Spiel und Simulation. Weitere Läden kommen in `shops` dazu (Aussehen in `src/ui/scene.ts`).
- `src/core/engine.ts`: Spielablauf ohne Oberfläche
- `src/core/planner.ts`: Simulation der Spielertypen, `bot.ts`: spielt das echte Spiel
- Verbesserungen: Preis-Stufe, Werkzeug, Fleischsorte, Fleischschale, Theke, Training, weitere Kollegen, Filialleiter
- Zum Mitmachen: Halten und Wischen am Spieß, Dönerrausch, Goldener Döner, Aufträge, Chef-Bestellungen mit Serie, Döner-Duell gegen Kalle
- `src/ui`: Oberfläche und Grafiken, `src/services`: Speichern, Geräusche, Updates
- `docs/BALANCING.md`: Ergebnisse vorher und nachher

## Testmodus
`?test` an die Adresse hängen oder im Tab „Laden“ 7-mal auf die Versionszeile tippen: Zeitraffer, Bot, Geld, Offline-Zeit und Kalle. Der Testmodus hat einen eigenen Spielstand.
