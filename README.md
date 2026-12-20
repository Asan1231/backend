# Assignment 1 - Products API in pure Node.js

| | |
|---|---|
| Student | Assan Dairabayev |
| Group | SE-2533 |
| Last digit of student ID | 4 |
| Variant | 4 - Products, `/api/products`, filter by `category` |
| GitHub repository | https://github.com/Asan1231/backend |

A small JSON REST API built only with Node.js built-in modules (`http`, `fs/promises`, `path`, `url`, `crypto`). No Express and no runtime dependencies. Records are stored in `data/products.json`.

## Requirements

Node.js 22 or newer.

## How to install and run

```bash
npm install     # nothing to download: there are no dependencies
npm start       # node src/server.js
npm run dev     # node --watch src/server.js, restarts on file changes
```

The server listens on `process.env.PORT`, or on port 3000 if it is not set:

```bash
PORT=4000 npm start
```

## Product fields

| Field | Type | Required | Rule |
|---|---|---|---|
| `name` | string | yes | not empty |
| `category` | string | yes | not empty |
| `price` | number | yes | `>= 0` |
| `inStock` | boolean | no | `true` or `false` |
| `id` | string | set by server | `crypto.randomUUID()` |
| `createdAt`, `updatedAt` | string | set by server | ISO 8601 date-time |

Other fields sent by the client, including `id`, `createdAt` and `updatedAt`, are ignored.

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | - |
| GET | `/api/products` | List all products, optional `?category=` filter (case-insensitive) | 200 | - |
| GET | `/api/products/:id` | Get one product | 200 | 404 |
| POST | `/api/products` | Create a product | 201 + `Location` | 400 |
| PUT | `/api/products/:id` | Replace a product, all required fields | 200 | 400, 404 |
| PATCH | `/api/products/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/products/:id` | Delete a product | 204 | 404 |

An unknown path returns 404. A known path with an unsupported method returns 405 with an `Allow` header. An unexpected error returns 500 with a generic message.

### curl examples

Replace `<id>` with an id from `GET /api/products`.

```bash
# API info
curl http://localhost:3000/

# List all products
curl http://localhost:3000/api/products

# Filter by category
curl "http://localhost:3000/api/products?category=electronics"

# Get one product
curl http://localhost:3000/api/products/<id>

# Create a product
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"USB-C Cable","category":"Electronics","price":9.99,"inStock":true}'

# Replace a product
curl -X PUT http://localhost:3000/api/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"name":"USB-C Cable 2m","category":"Electronics","price":12.5,"inStock":false}'

# Update a product partially
curl -X PATCH http://localhost:3000/api/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"price":11}'

# Delete a product
curl -X DELETE http://localhost:3000/api/products/<id>
```

## Response format

```json
{ "data": { "id": "...", "name": "..." } }
{ "count": 2, "data": [ ... ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["name is required"] } }
```

`details` appears only for validation errors. Every JSON response has the header `Content-Type: application/json; charset=utf-8`.

## Project structure

```
src/
  server.js     creates the HTTP server, request logger, top-level error handling
  router.js     matches method + path (including :id) to a handler, 404 / 405
  handlers.js   one function per endpoint
  storage.js    readAll() / writeAll() / update() with fs/promises
  validate.js   validation rules for product fields
  config.js     port, student info, resource name and field rules
  utils.js      sendJson(), sendError(), parseJsonBody(), HttpError
data/products.json                          sample data (6 products)
postman/assignment1.postman_collection.json Postman collection v2.1
```

## Postman

Import `postman/assignment1.postman_collection.json`. The folder **Endpoints** has one request per endpoint; run it from top to bottom, because "Create product" saves the new id into the `productId` variable. The folder **Error cases** has invalid JSON (400), validation error (400), product not found (404) and unsupported method (405).

## AI usage statement

Claude (Anthropic) was used to help write the code skeleton, README and Postman collection. I reviewed, tested and can explain all of the code.