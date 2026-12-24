# Change Guide

Dit document is bedoeld als praktisch naslagwerk voor toekomstige wijzigingen.

## Veelgevraagde wijzigingstypes

## 1. Een veld toevoegen aan opgeslagen rondetijden

Raak meestal deze plekken:

- `components/LapTimeForm.js`
- `app/api/lap-times/route.js`
- `app/api/lap-times/[id]/route.js`
- `components/AdminDatabaseManager.js`
- `app/api/admin/import/route.js` en `app/api/admin/export/route.js`
- `db/queries/lap-times.js`
- `db/migrations/`
- eventueel `components/PublicTrackScoreboard.js`
- eventueel `components/RecentLapTimesList.js`

Controleer altijd:

- frontend validatie
- API-validatie
- SQL insert/select statements
- bestaande migraties versus nieuwe migratie
- eventuele documentatie in `docs/`

## 2. Iets veranderen aan de admin-login

Raak meestal deze plekken:

- `app/admin/login/page.js`
- `components/AdminLoginForm.js`
- `app/api/auth/login/route.js`
- `app/admin/logout/route.js`
- `app/admin/password/page.js`
- `middleware.js`
- `lib/auth.js`
- `.env.example`

## 3. Scoreboard-layout of filtering aanpassen

Raak meestal deze plekken:

- `components/PublicTrackScoreboard.js`
- `components/AdminTrackRecentList.js`
- `components/CircuitStrip.js`
- `app/globals.css`
- `lib/circuit-assets.js`

## 4. Circuit-assets of vlaggen wijzigen

Raak meestal deze plekken:

- `public/circuits/<slug>/track.png`
- `public/circuits/<slug>/flag.png`
- `lib/circuit-assets.js`
- `docs/f1-track-countries.md`

Een circuit verschijnt in de keuzelijst zodra het in `lib/circuit-assets.js` staat. Verwijder geen circuits waar al tijden op staan.

### Ontwerp bekijken tijdens het aanpassen

Start in VS Code de taak **F1 preview**, of voer `npm run preview` uit. De preview staat op http://localhost:3001, ververst vanzelf en gebruikt een eigen database met een kopie van de lokale tijden. De echte app en haar database veranderen niet. Voer geen `npm run build` uit terwijl de preview draait.

### Circuitfeiten bijwerken

Land, eerste GP, lengte en snelste raceronde staan in `lib/circuit-facts.js`.

### Racekalender bijwerken

Vervang de lijst in `lib/f1-calendar.js` door het nieuwe seizoen. `trackName` moet exact overeenkomen met een naam in `lib/circuit-assets.js`, anders ontbreekt de afbeelding. Zet bij `sessions` de starttijden in UTC; de app rekent ze om naar Nederlandse tijd.

### Toegestane rondetijd aanpassen

Wijzig `MIN_LAP_TIME_MS` of `MAX_LAP_TIME_MS` in `lib/time.js` en de tekst `lapTimeRangeError` in `lib/admin-text.js`.

## 5. Database-schema aanpassen

Werkvolgorde:

1. Nieuwe migratie toevoegen in `db/migrations/`. Postgres voert die alleen automatisch uit op een lege database. Op bestaande installaties moet je het SQL-bestand zelf uitvoeren.
2. Querylaag aanpassen in `db/queries/`
3. API-routes aanpassen
4. UI aanpassen
5. `README.md` bijwerken als er een nieuwe migratiestap nodig is
6. Relevante docs in `docs/` bijwerken

## Belangrijke conventies in deze repo

- UI-teksten staan centraal in tekstbestanden onder `lib/`
- Circuitnamen worden als strings gebruikt en moeten consistent blijven tussen formulier, assets en database
- Publieke en admin-pagina's zijn server-rendered en forceren dynamische rendering
- Admin-auth is cookie-gebaseerd en hangt af van `.env`
- Grote handmatige style-aanpassingen gebeuren centraal in `app/globals.css`

## Snelle mentale kaart voor Codex

Als je later wilt dat Codex snel werkt, kun je iets zeggen als:

- "Gebruik `docs/repo-overview.md` als startpunt"
- "Gebruik `docs/architecture-and-dataflow.md` voor de datastroom"
- "Gebruik `docs/change-guide.md` als checklist voor de wijziging"

Dat helpt om sneller de juiste bestanden en lagen te vinden.
