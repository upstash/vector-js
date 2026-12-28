# Upstash Vector & Vite Example

In this example, you can find how you can use Upstash Vector with a [Vite](https://vite.dev) + React app.

Vite only builds the browser code, so the queries run in a small [Express](https://expressjs.com) server and the token stays there. Never put the token in a `VITE_` variable, because those end up in the browser bundle.

The client is initialized in [`server/index.ts`](./server/index.ts) like:

```ts
const index = new Index({ url, token });
```

The server has two endpoints:

- `POST /api/notes` upserts a note. The index has an embedding model, so the text is sent as `data` and Upstash creates the vector.
- `GET /api/search?q=...` returns the 3 notes that are closest in meaning to the query.

The endpoints are open to anyone who can reach the server. Add authentication and [rate limiting](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview) before you deploy an app like this.

## Local Development

First, install the dependencies with Node.js 22.18 or newer:

```
npm install
```

Then, create an index with an embedding model in the [Upstash Console](https://console.upstash.com/vector), copy `.env.example` to `.env` and fill the environment variables:

```
UPSTASH_VECTOR_REST_URL="***"
UPSTASH_VECTOR_REST_TOKEN="***"
```

Finally, run:

```
npm run dev
```

This starts the Vite dev server on http://localhost:5173 and the API on port 3001. Vite forwards `/api` requests to the API.

## Production

```
npm run build
npm start
```

`npm start` serves both the built app and the API on http://localhost:3001. Set `PORT` to use another port.
