#!/usr/bin/env bash
# Installeert of werkt het F1 Scoreboard bij vanaf deze USB-stick, zonder internet.
set -uo pipefail

USB="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STAMP="$(date +%Y%m%d-%H%M%S)"
APP_DIR="$HOME/f1-scoreboard"
PROJECT="f1-scoreboard"
DOCKER=(docker)
VOLUME="f1_scoreboard_db_data"
DB_CONTAINER=""
TEMP_DB="f1-scoreboard-usb-tijdelijk"
TEMP_STARTED=no

cleanup() {
  if [ "$TEMP_STARTED" = yes ]; then
    "${DOCKER[@]}" stop "$TEMP_DB" >/dev/null 2>&1
    "${DOCKER[@]}" rm "$TEMP_DB" >/dev/null 2>&1
    TEMP_STARTED=no
  fi
}
# Gegevens om een probleem te onderzoeken, zonder wachtwoorden.
diagnose() {
  {
    echo "Melding: $1"
    echo "Map: $APP_DIR | project: $PROJECT | database: $DB_CONTAINER"
    "${DOCKER[@]}" ps -a --format '{{.Names}} | {{.Image}} | {{.Status}} | {{.Label "com.docker.compose.project"}} | {{.Label "com.docker.compose.project.working_dir"}}'
    "${DOCKER[@]}" volume ls --format '{{.Name}}'
    echo "Gevonden mappen:"
    find_installs
  } > "$USB/diagnose-$STAMP.txt" 2>&1
}
finish() {
  cleanup
  echo
  read -r -p "Druk op Enter om dit venster te sluiten. " _ || true
  exit "$1"
}
stop() {
  echo
  echo "GESTOPT: $1"
  diagnose "$1" && echo "Details staan op de stick in diagnose-$STAMP.txt."
  finish 1
}
step() { echo; echo "== $1"; }
compose() { "${DOCKER[@]}" compose -p "$PROJECT" "$@"; }
label() {
  local container value
  for container in "$DB_CONTAINER" f1-scoreboard-app; do
    [ -n "$container" ] || continue
    value="$("${DOCKER[@]}" inspect "$container" --format "{{index .Config.Labels \"$1\"}}" 2>/dev/null)"
    [ -n "$value" ] && { echo "$value"; return; }
  done
}
container_env() {
  "${DOCKER[@]}" inspect "$1" --format '{{range .Config.Env}}{{println .}}{{end}}' 2>/dev/null | sed -n "s/^$2=//p" | head -1
}
find_installs() {
  find "$HOME" /home /opt /srv -maxdepth 6 -name docker-compose.yml -not -path '*/node_modules/*' 2>/dev/null | sort -u | while read -r file; do
    grep -q "$VOLUME" "$file" 2>/dev/null && dirname "$file"
  done
}
usable() { [ -d "$1/.git" ] && [ -w "$1/.git" ] && [ -r "$1/.env" ]; }
random() { od -An -N32 -tx1 /dev/urandom | tr -d ' \n'; }
count_laps() {
  "${DOCKER[@]}" exec "${DB_CONTAINER:-f1-scoreboard-db}" sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Atc "select count(*) from lap_times"' 2>/dev/null | tr -d '[:space:]'
}
load_db_image() {
  "${DOCKER[@]}" image inspect postgres:15-alpine >/dev/null 2>&1 || "${DOCKER[@]}" load -i "$USB/f1-db.tar" || stop "De database-software kon niet worden geladen."
}
wait_for_db() {
  for _ in $(seq 30); do
    [ -n "$(count_laps)" ] && return 0
    sleep 1
  done
  return 1
}

echo "F1 Scoreboard bijwerken"

step "Controleren"
for file in f1-app.tar f1-db.tar f1-code.bundle; do
  [ -s "$USB/$file" ] || stop "$file ontbreekt op de USB-stick. Maak de stick opnieuw."
done
command -v git >/dev/null || stop "Git staat niet op deze laptop. Daar is eenmalig internet voor nodig."
command -v docker >/dev/null || stop "Docker staat niet op deze laptop. Daar is eenmalig internet voor nodig."
if ! docker info >/dev/null 2>&1; then
  echo "Voor Docker is het wachtwoord van deze laptop nodig (je ziet niets tijdens het typen)."
  DOCKER=(sudo docker)
  "${DOCKER[@]}" info >/dev/null 2>&1 || stop "Docker start niet, of het wachtwoord klopt niet."
fi
"${DOCKER[@]}" compose version >/dev/null 2>&1 || stop "Docker Compose ontbreekt op deze laptop."

HAS_DATA=no
"${DOCKER[@]}" volume inspect "$VOLUME" >/dev/null 2>&1 && HAS_DATA=yes
if [ "$HAS_DATA" = yes ]; then
  # Nooit twee databases op dezelfde gegevens: gebruik altijd de bestaande container.
  DB_CONTAINER="$("${DOCKER[@]}" ps --filter "volume=$VOLUME" --format '{{.Names}}' | head -1)"
  [ -n "$DB_CONTAINER" ] || DB_CONTAINER="$("${DOCKER[@]}" ps -a --filter "volume=$VOLUME" --format '{{.Names}}' | head -1)"
fi
found_project="$(label com.docker.compose.project)"
[ -n "$found_project" ] && PROJECT="$found_project"
[ -n "$DB_CONTAINER" ] && [ -z "$found_project" ] && stop "De database is niet met Docker Compose gestart. Er is niets gewijzigd."

MODE=nieuw
OLD_ENV=""
installs="$( { label com.docker.compose.project.working_dir; echo "$HOME/f1-scoreboard"; find_installs; } | awk 'NF && !seen[$0]++')"
while read -r dir; do
  if usable "$dir"; then APP_DIR="$dir"; MODE=bijwerken; break; fi
  [ -z "$OLD_ENV" ] && [ -r "$dir/.env" ] && OLD_ENV="$dir/.env"
done <<< "$installs"

if [ "$MODE" = bijwerken ]; then
  echo "App gevonden in $APP_DIR"
  [ -z "$(git -C "$APP_DIR" status --porcelain --untracked-files=no)" ] || stop "Er zijn bestanden aangepast in $APP_DIR. Er is niets gewijzigd."
else
  [ -e "$APP_DIR" ] && APP_DIR="$HOME/f1-scoreboard-$STAMP"
  [ "$HAS_DATA" = yes ] && echo "De oude app-map is er niet meer. De app komt in $APP_DIR, met de bestaande rondetijden."
fi

# Instellingen: uit het oude .env-bestand, anders uit de bestaande containers.
NEW_PASSWORD=no
[ "$MODE" = bijwerken ] && OLD_ENV="$APP_DIR/.env"
from_env() { [ -n "$OLD_ENV" ] && sed -n "s/^$1=//p" "$OLD_ENV" | tail -1 | tr -d '\r"' | tr -d "'"; }
setting() {
  local value
  value="$(from_env "$1")"
  [ -z "$value" ] && [ -n "$DB_CONTAINER" ] && value="$(container_env "$DB_CONTAINER" "$1")"
  [ -z "$value" ] && value="$(container_env f1-scoreboard-app "$1")"
  echo "${value:-$2}"
}
PG_DB="$(setting POSTGRES_DB f1_scoreboard)"
PG_USER="$(setting POSTGRES_USER f1_scoreboard)"
PG_PASSWORD="$(setting POSTGRES_PASSWORD "")"
[ -z "$PG_PASSWORD" ] && { PG_PASSWORD="$(random)"; NEW_PASSWORD="$HAS_DATA"; }

before=""
if [ "$HAS_DATA" = yes ]; then
  step "Back-up maken van de rondetijden"
  if [ -n "$DB_CONTAINER" ]; then
    "${DOCKER[@]}" start "$DB_CONTAINER" >/dev/null 2>&1
  else
    load_db_image
    "${DOCKER[@]}" run -d --name "$TEMP_DB" --network none -e POSTGRES_USER="$PG_USER" -e POSTGRES_DB="$PG_DB" -v "$VOLUME:/var/lib/postgresql/data" postgres:15-alpine >/dev/null || stop "De bestaande database kon niet worden geopend. Er is niets gewijzigd."
    TEMP_STARTED=yes
    DB_CONTAINER="$TEMP_DB"
  fi
  wait_for_db || stop "De database reageert niet, dus een back-up lukt niet. Er is niets gewijzigd."
  before="$(count_laps)"
  mkdir -p "$USB/backups" || stop "Schrijven naar de USB-stick lukt niet. Er is niets gewijzigd."
  backup="$USB/backups/rondetijden-$STAMP.sql"
  "${DOCKER[@]}" exec "$DB_CONTAINER" sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "$backup" || stop "De back-up is mislukt. Er is niets gewijzigd."
  grep -q "PostgreSQL database dump complete" "$backup" || stop "De back-up is niet compleet. Er is niets gewijzigd."
  sync
  echo "$before rondetijden opgeslagen in backups/$(basename "$backup")"
  if [ "$NEW_PASSWORD" = yes ]; then
    echo "Het oude databasewachtwoord is onbekend. Er wordt een nieuw ingesteld."
    "${DOCKER[@]}" exec "$DB_CONTAINER" sh -c "psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -v ON_ERROR_STOP=1 -qc \"alter user current_user password '$PG_PASSWORD'\"" || stop "Het databasewachtwoord kon niet worden ingesteld."
  fi
  cleanup
fi

step "Nieuwe versie laden (dit kan enkele minuten duren)"
"${DOCKER[@]}" load -i "$USB/f1-app.tar" || stop "De app kon niet worden geladen. De oude versie draait nog."
if [ "$PROJECT" != "f1-scoreboard" ]; then
  "${DOCKER[@]}" tag f1-scoreboard-app:latest "$PROJECT-app:latest" || stop "De app kon niet worden klaargezet."
fi
load_db_image

step "Bestanden bijwerken"
if [ "$MODE" = bijwerken ]; then
  git -C "$APP_DIR" fetch "$USB/f1-code.bundle" main || stop "De code kon niet worden gelezen. De oude versie draait nog."
  new_commit="$(git -C "$APP_DIR" rev-parse FETCH_HEAD)"
  git -C "$APP_DIR" checkout -q main || stop "Overschakelen naar main lukt niet. De oude versie draait nog."
  git -C "$APP_DIR" merge --ff-only "$new_commit" || stop "De code op deze laptop wijkt af. De oude versie draait nog."
else
  git clone -q -b main "$USB/f1-code.bundle" "$APP_DIR" || stop "De app kon niet worden gekopieerd."
  git -C "$APP_DIR" remote set-url origin https://github.com/donny-sys/f1-scoreboard.git
  (umask 077; cat > "$APP_DIR/.env" <<ENV
APP_PORT='$(setting APP_PORT 3000)'
POSTGRES_DB='$PG_DB'
POSTGRES_USER='$PG_USER'
POSTGRES_PASSWORD='$PG_PASSWORD'
APP_URL='$(setting APP_URL http://localhost:3000)'
ADMIN_SESSION_TOKEN='$(setting ADMIN_SESSION_TOKEN "$(random)")'
ENV
  ) || stop "De instellingen konden niet worden gemaakt."
fi

step "App starten"
DB_CONTAINER="f1-scoreboard-db"
cd "$APP_DIR" || stop "$APP_DIR is niet bereikbaar."
compose up -d --no-build --remove-orphans || stop "De app start niet. De rondetijden zijn niet verwijderd."

step "Resultaat controleren"
ok=no
for _ in $(seq 60); do
  if compose exec -T app wget -q -O /dev/null http://127.0.0.1:3000/public </dev/null 2>/dev/null; then ok=yes; break; fi
  sleep 1
done
if [ "$ok" != yes ]; then
  compose logs --tail 100 > "$USB/foutmelding-$STAMP.txt" 2>&1
  stop "De app reageert niet. Details staan op de stick in foutmelding-$STAMP.txt."
fi
wait_for_db || stop "De app draait, maar de database reageert niet."
compose exec -T app node -e '
const { Client } = require("pg");
const e = process.env;
const c = new Client({ host: e.DATABASE_HOST, port: e.DATABASE_PORT, database: e.POSTGRES_DB, user: e.POSTGRES_USER, password: e.POSTGRES_PASSWORD });
c.connect().then(() => c.query("select 1 from lap_times limit 1")).then(() => process.exit(0), (error) => { console.error(error.message); process.exit(1); });
' </dev/null || stop "De app kan niet bij de database. De rondetijden zijn er nog en de back-up staat op de stick."
after="$(count_laps)"
if [ -n "$before" ] && [ "$after" -lt "$before" ]; then
  stop "Er zijn nu $after rondetijden, dat waren er $before. De back-up staat op de stick."
fi

port="$(sed -n 's/^APP_PORT=//p' .env | tr -d "\r\"'" | tail -1)"
url="http://localhost:${port:-3000}"
echo
echo "KLAAR. De app draait met $after rondetijden: $url"
[ "$HAS_DATA" = no ] && echo "Eerste keer inloggen op $url/admin gaat met admin / admin."
command -v xdg-open >/dev/null && (xdg-open "$url" >/dev/null 2>&1 &)
finish 0
