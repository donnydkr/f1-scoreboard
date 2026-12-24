# Architecture And Dataflow

Dit document beschrijft hoe data, pagina's en mutaties door de app bewegen.

## Runtime-model

De app gebruikt server-rendered pagina's binnen de Next.js App Router.

- `app/page.js`: stuurt `/` door naar `/public`
- `app/public/page.js`: publiek scoreboard
- `app/invoerscherm/page.js`: invoeren van tijden en coureurs, zonder login
- `app/admin/page.js`: dashboard met totalen en updatestatus, met login
- `app/admin/records/page.js`: records zoeken, bewerken en verwijderen, met login

Deze pagina's gebruiken `export const dynamic = "force-dynamic"` (behalve de redirect op `/`). Ze worden dus niet statisch gecached en database-updates zijn direct zichtbaar.

## Publieke flow

1. De browser opent `/` en wordt doorgestuurd naar `/public`
2. De pagina haalt alle tijden op via `getAllLapTimes()` en het actieve circuit via `getAppSetting("public_active_circuit")`
3. `PublicTrackScoreboard` toont per circuit de snelste tijden en de circuitfilters
4. `AutoRefresh` ververst de data elke 5 seconden (`SCOREBOARD_REFRESH_MS`)
5. Komt er een nieuw circuitrecord binnen, dan verschijnt `CircuitRecordCelebration`

## Wat is beveiligd

| Onderdeel | Login nodig |
| --- | --- |
| `/public`, `/invoerscherm` | Nee |
| `POST /api/lap-times`, `POST /api/drivers` | Nee |
| `PATCH` en `DELETE` op `/api/lap-times/[id]` en `/api/drivers` | Ja |
| `/admin`, `/admin/records` | Ja |
| `/api/admin/import`, `/api/admin/export`, `/api/admin/database` | Ja |

De app is bedoeld voor lokaal gebruik op de laptop bij de sims. Daarom werkt het invoerscherm zonder login. Let op: iedereen die de app kan bereiken, kan dus tijden en coureurs toevoegen. Wijzigen en verwijderen kan alleen als beheerder. Zonder login tonen die knoppen op het invoerscherm een venster om in te loggen.

## Admin-auth flow

1. `middleware.js` controleert de sessiecookie voor `/admin/*` en `/api/admin/*`
2. Zonder geldige cookie volgt een redirect naar `/admin/login`, of een 401 bij API-routes
3. `AdminLoginForm` stuurt gebruikersnaam en wachtwoord naar `POST /api/auth/login`
4. De eerste login is `admin` / `admin`. Daarna moet het wachtwoord direct gewijzigd worden via `/admin/password`
5. Het nieuwe wachtwoord wordt als scrypt-hash opgeslagen in `app_settings`
6. De cookie bevat `ADMIN_SESSION_TOKEN` en is 14 dagen geldig
7. Uitloggen gaat via `/admin/logout`

De adminpagina's en admin-API's controleren de sessie zelf ook nog een keer.

## Tijd opslaan

1. `LapTimeForm` op `/invoerscherm` verstuurt JSON naar `POST /api/lap-times`
2. De API-route valideert de velden en zet de tijd om naar milliseconden
3. Alleen rondetijden van 30 seconden tot en met 3 minuten zijn toegestaan (`MIN_LAP_TIME_MS` en `MAX_LAP_TIME_MS` in `lib/time.js`)
4. `createLapTime()` vergelijkt binnen een transactie met de bestaande tijd voor dezelfde coureur, hetzelfde circuit en dezelfde weersituatie:
   - langzamer of gelijk: niet opgeslagen
   - sneller: de oude tijd wordt vervangen
5. Na het opslaan wordt `public_active_circuit` bijgewerkt, zodat het scoreboard naar dat circuit schakelt
6. De frontend toont feedback en doet `router.refresh()`

## Tijd bewerken of verwijderen

- Bewerken: in `/admin/records`, via `PATCH /api/lap-times/[id]`. Hier geldt dezelfde tijdslimiet, maar er wordt niet gecontroleerd of er al een snellere tijd bestaat.
- Verwijderen: in `/admin/records` of op `/invoerscherm`, via `DELETE /api/lap-times/[id]`

## Coureur aanmaken, hernoemen of verwijderen

- `POST /api/drivers` maakt een coureur aan, of geeft de bestaande terug. Hoofdletters maken geen verschil.
- `PATCH /api/drivers` hernoemt een coureur en werkt ook alle bijbehorende rondetijden bij
- `DELETE /api/drivers` verwijdert een coureur met alle bijbehorende rondetijden

## Importeren en exporteren

- `GET /api/admin/export` levert alle rondetijden als CSV
- `POST /api/admin/import` leest een CSV in hetzelfde formaat in. Met de optie "Verwijder alle records" worden eerst alle tijden en coureurs gewist. De tijdslimiet geldt niet bij importeren.

## Database wissen

Op `/admin` kan een admin de volledige database wissen, na het intypen van `WISSEN`. `DELETE /api/admin/database` verwijdert alle rondetijden, alle coureurs en het actieve circuit. Het admin-wachtwoord blijft bestaan.

## Racekalender

`AdminUpcomingRaceCard` toont op `/invoerscherm` de race van deze week of de eerstvolgende race. De data staan vast in `lib/f1-calendar.js` (seizoen 2027). Na de laatste race verdwijnt het blok, tot de kalender is bijgewerkt.

## Updatestatus

`scripts/write-build-metadata.mjs` legt tijdens de Docker-build de git-commit vast. `lib/deployment-status.js` vergelijkt die op het admin-dashboard met de laatste commit op GitHub.

## Belangrijke ontwerpkeuzes

- Er is één admin-account, geen gebruikerssysteem
- Per coureur, circuit en weersituatie wordt één snelste tijd bewaard
- UI-teksten staan grotendeels in `lib/admin-text.js` en `lib/public-text.js`
- Styling staat in `app/globals.css`

Zie `docs/data-model.md` voor de tabellen en `docs/change-guide.md` voor waar je iets aanpast.
