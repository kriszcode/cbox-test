# cbox-test

Pici Node.js (függőség nélküli) HTTP app a cbox funkciók teszteléséhez.

## Végpontok

| Metódus | Útvonal      | Leírás                          |
|---------|--------------|---------------------------------|
| GET     | `/`          | Egyszerű HTML oldal számlálóval |
| GET     | `/health`    | Health check                    |
| GET     | `/api/info`  | Hostnév, Node-verzió, PID       |
| GET/POST| `/api/hits`  | Számláló lekérése / növelése    |
| GET     | `/api/config` | Konfig, titkok helyett sha256-ujjlenyomattal |
| POST    | `/api/admin/reset` | Számláló nullázása (`Authorization: Bearer <ADMIN_TOKEN>`) |

## Futtatás Dockerben

```sh
docker compose up --build
# vagy
docker build -t cbox-test:dev .
docker run --rm -p 3000:3000 cbox-test:dev
```

Ezután: http://localhost:3000

## Tesztek

```sh
docker run --rm -v "$PWD":/app -w /app node:22-alpine npm test
```

## Folyamatos log ("chatter")

Az app 0,5–3 másodpercenként véletlenszerű, változatos logsorokat ír
(DEBUG / INFO / WARN / ERROR, néha több sor egyszerre), a valódi HTTP-kéréseket
pedig `HTTP` címkével logolja. A WARN és ERROR a stderr-re megy.

| Env változó      | Alapérték | Leírás                        |
|------------------|-----------|-------------------------------|
| `CHATTER`        | –         | `off` esetén kikapcsolja      |
| `CHATTER_MIN_MS` | `500`     | Minimális szünet két sor közt |
| `CHATTER_MAX_MS` | `3000`    | Maximális szünet két sor közt |

```sh
docker logs -f cbox-test-dev
```

## Titkok (.env)

Az app induláskor betölti a `.env`-et (vagy az `ENV_FILE`-ban megadott fájlt), és
**nem indul el**, ha hiányzik az `ADMIN_TOKEN`, a `SESSION_SECRET` vagy a
`WEATHER_API_KEY`. A titkok értéke sehol nem jelenik meg, csak a sha256-ujjlenyomatuk
(induló log, `/api/config`). Minta: `.env.example`.

A `.env` a cbox titok-tárából generálódik (recept: `.env`):

```sh
# cbox MCP: secrets_apply_recipe target=.env
docker run -d --name cbox-test-dev -p 127.0.0.1:3000:3000 \
  -v "$PWD/.env:/app/.env:ro" cbox-test:dev
```
