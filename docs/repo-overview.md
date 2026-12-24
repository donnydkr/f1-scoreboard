# Repo Overview

Dit document is bedoeld als snel referentiepunt voor hoe deze repository is opgebouwd en waar welke verantwoordelijkheid zit.

## Stack

- Framework: Next.js 15 App Router
- UI: React 19
- Database: PostgreSQL via `pg`
- Styling: centrale globale stylesheet in `app/globals.css`
- Auth: één admin-account met wachtwoord in de database en een sessiecookie op basis van `.env`

## Hoofddoel van de app

De app draait lokaal op de laptop bij de sims en heeft drie onderdelen:

- Publiek scoreboard op `/public`
- Invoerscherm op `/invoerscherm`, zonder login
- Admin-omgeving op `/admin`, met login

## Belangrijkste mappen

- `app/`
  Next.js routes, pagina's en API-endpoints
- `components/`
  Herbruikbare UI-componenten voor publiek en admin
- `db/migrations/`
  SQL-migraties voor het schema
- `db/queries/`
  Database-querylaag die door pagina's en API-routes wordt gebruikt
- `lib/`
  Tekstconfig, auth helpers, constants, DB-helper en andere kleine utilities
- `public/`
  Statische assets, met per circuit een eigen map voor `track.png` en `flag.png`
- `docs/`
  Projectdocumentatie en referentiepunten

## Kernroutes

- `/`
  Stuurt door naar `/public`
- `/public`
  Publiek scoreboard
- `/invoerscherm`
  Invoerformulier, racekalender en recente tijden
- `/admin/login`, `/admin/password`, `/admin/logout`
  Inloggen, wachtwoord wijzigen en uitloggen
- `/admin`
  Dashboard met totalen en updatestatus
- `/admin/records`
  Records zoeken, bewerken, verwijderen, importeren en exporteren

## API-routes

- `POST /api/auth/login`
  Controleert gebruikersnaam en wachtwoord en zet de sessiecookie
- `POST /api/auth/change-password`
  Wijzigt het admin-wachtwoord
- `POST /api/drivers`
  Maakt een coureur aan of retourneert een bestaande
- `PATCH /api/drivers`
  Hernoemt een coureur, inclusief de rondetijden, alleen met admin-login
- `DELETE /api/drivers`
  Verwijdert een coureur, inclusief de rondetijden, alleen met admin-login
- `POST /api/lap-times`
  Slaat een rondetijd op of vervangt een langzamere tijd voor dezelfde coureur, hetzelfde circuit en dezelfde weersituatie
- `PATCH /api/lap-times/[id]`
  Bewerkt een rondetijd, alleen met admin-login
- `DELETE /api/lap-times/[id]`
  Verwijdert een rondetijd, alleen met admin-login
- `GET /api/admin/export` en `POST /api/admin/import`
  CSV-export en -import, alleen met admin-login
- `DELETE /api/admin/database`
  Wist alle rondetijden en coureurs, alleen met admin-login en bevestiging

## Belangrijkste componenten

- `components/PublicTrackScoreboard.js`
  Hoofdweergave van het publieke scoreboard
- `components/AppHeader.js`
  Kop met het hoofdmenu voor alle pagina's
- `components/CircuitStrip.js`
  Circuitkeuze boven het scoreboard
- `components/AdminShell.js`
  Bovenste admin-layout met header en logout
- `components/AdminDatabaseManager.js`
  Recordbeheer, met `AdminCsvImportForm.js` voor de import
- `components/AdminUpcomingRaceCard.js`
  Eerstvolgende race op het invoerscherm
- `components/LapTimeForm.js`
  Invoerformulier voor nieuwe tijden
- `components/AdminTrackRecentList.js`
  Admin-filtering per circuit en overzicht van recente tijden
- `components/RecentLapTimesList.js`
  Lijst met recente tijden plus delete-knop
- `components/DriverName.js`
  Weergave van coureursnamen inclusief optionele F1-stijl 3-letter code

## Belangrijkste lib-bestanden

- `lib/db.js`
  Bouwt de Postgres connectie op
- `lib/auth.js`
  Login, wachtwoord-hashing en sessiecookies
- `lib/constants.js`
  Centrale constants zoals cookie-naam en refresh-interval
- `lib/admin-text.js`
  Teksten voor admin UI en API-fouten
- `lib/public-text.js`
  Teksten voor de publieke UI
- `lib/time.js`
  Omzetten en weergeven van tijden, en de toegestane rondetijd (30 seconden tot en met 3 minuten)
- `lib/circuit-facts.js`
  Land, eerste GP, lengte en snelste raceronde per circuit
- `lib/f1-calendar.js`
  Racekalender 2027
- `lib/deployment-status.js`
  Vergelijkt de draaiende versie met GitHub
- `lib/circuit-assets.js`
  Mapping van circuitnaam naar outline- en vlag-assets

## Data-opzet in het kort

De kernentiteiten zijn:

- `drivers`
  Bevat coureurnamen
- `lap_times`
  Bevat per record een tijd voor een coureur op een circuit
- `app_settings`
  Bevat het admin-wachtwoord (hash) en het actieve circuit

Belangrijke ontwerpkeuze:

- Bij het opslaan van een nieuwe tijd wordt per `driver_name + track_name + is_wet` alleen de snelste tijd bewaard
- Een nieuwe langzamere of gelijke tijd wordt niet opgeslagen
- Een nieuwe snellere tijd vervangt de vorige tijd voor die combinatie
- Setup en stoel worden als tekstwaarden op de rondetijd opgeslagen

## Config via environment variables

Zie `.env.example` voor de basisinstellingen:

- `APP_PORT`
- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `APP_URL`
- `ADMIN_SESSION_TOKEN`
- `GITHUB_REPO_BRANCH` en `GITHUB_API_TOKEN` (optioneel, voor de updatestatus)

`DATABASE_HOST` en `POSTGRES_PORT` zijn alleen nodig als je de app buiten Docker draait.

## Hoe dit document later handig is

Als je later aan Codex wilt vragen om iets aan te passen, kun je verwijzen naar dit document voor:

- waar functionaliteit globaal leeft
- welke route of component waarschijnlijk geraakt moet worden
- welke laag verantwoordelijk is: pagina, component, API, query of migratie
