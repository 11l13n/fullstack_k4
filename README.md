## Запуск

```bash
docker compose up --build
```

API:

```text
http://localhost
```

Остановка:

```bash
docker compose down
```

Очистка данных:

```bash
docker compose down -v
```

## Практика 19: PostgreSQL CRUD

Сделано:

- CRUD пользователей через PostgreSQL: `/api/users`;
- таблица создается из `src/db/init.sql`;
- поля: `id`, `first_name`, `last_name`, `age`, `created_at`, `updated_at`;
- доступ только для роли `admin`;
- есть валидация и `404`, если пользователь не найден.

Проверка:

```bash
curl -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123","role":"admin"}'

curl -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

Скопировать `accessToken`, дальше вместо `TOKEN` вставить его:

```bash
curl -X POST http://localhost/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"first_name":"Fedor","last_name":"Sidorov","age":22}'

curl http://localhost/api/users \
  -H "Authorization: Bearer TOKEN"

curl http://localhost/api/users/1 \
  -H "Authorization: Bearer TOKEN"

curl -X PATCH http://localhost/api/users/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"age":22}'

curl -X DELETE http://localhost/api/users/1 \
  -H "Authorization: Bearer TOKEN"
```

## Практика 20: MongoDB CRUD

Сделано:

- CRUD пользователей через MongoDB/Mongoose: `/api/mongo/users`;
- поля: `first_name`, `last_name`, `age`, `created_at`, `updated_at`;
- есть валидация, `400` для неверного MongoDB id и `404`, если пользователь не найден.

Проверка:

```bash
curl -X POST http://localhost/api/mongo/users \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Anna","last_name":"Sokolova","age":20}'

curl http://localhost/api/mongo/users

curl http://localhost/api/mongo/users/MONGO_USER_ID

curl -X PATCH http://localhost/api/mongo/users/MONGO_USER_ID \
  -H "Content-Type: application/json" \
  -d '{"age":23}'

curl -X DELETE http://localhost/api/mongo/users/MONGO_USER_ID

curl http://localhost/api/mongo/users/not-valid-id
```

Последний запрос должен вернуть `400`.

## Практика 21: Redis + JWT/RBAC

Сделано:

- auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/me`;
- пароли хэшируются через `bcrypt`;
- роли: `user`, `seller`, `admin`;
- товары хранятся в MongoDB: `/api/products`;
- Redis кэширует пользователей и товары;
- первый GET возвращает `source: "server"`, повторный GET возвращает `source: "cache"`.

Проверка:

```bash
curl -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"seller","password":"password123","role":"seller"}'

curl -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"seller","password":"password123"}'

curl -X POST http://localhost/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"name":"Keyboard","price":4990,"description":"Mechanical keyboard"}'

curl http://localhost/api/products \
  -H "Authorization: Bearer TOKEN"

curl http://localhost/api/products \
  -H "Authorization: Bearer TOKEN"
```

Во втором `GET /api/products` должно быть `source: "cache"`.

## Практика 22: Nginx + HAProxy

Сделано:

- Nginx балансирует `app1` и `app2`;
- `app3` работает как backup;
- `/status` показывает `serverId`, PostgreSQL, MongoDB, Redis и uptime;
- `haproxy/haproxy.cfg` добавлен как альтернативный пример.

Проверка:

```bash
curl http://localhost/status
```

`serverId` должен меняться между `app1` и `app2`.

Проверка backup:

```bash
docker compose stop app1 app2
curl http://localhost/status
docker compose start app1 app2
```

При остановленных `app1` и `app2` должен ответить `app3`.

## Практика 23: Docker Compose

Сделано:

- `Dockerfile` на `node:18-alpine`;
- сервисы: `nginx`, `app1`, `app2`, `app3`, `postgres`, `mongo`, `redis`;
- наружу открыт только Nginx на порту `80`;
- PostgreSQL и MongoDB сохраняют данные в volumes.

Проверка:

```bash
docker compose ps
docker volume ls
```
