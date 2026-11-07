# cbox-test

Pici Node.js (függőség nélküli) HTTP app a cbox funkciók teszteléséhez.

## Végpontok

| Metódus | Útvonal      | Leírás                          |
|---------|--------------|---------------------------------|
| GET     | `/`          | Egyszerű HTML oldal számlálóval |
| GET     | `/health`    | Health check                    |
| GET     | `/api/info`  | Hostnév, Node-verzió, PID       |
| GET/POST| `/api/hits`  | Számláló lekérése / növelése    |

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
