# Upstash Vector & Next.js Example

In this example, you can find how you can use Upstash Vector with Next.js.

The client is initialized in [`src/app/api/vector.ts`](./src/app/api/vector.ts) like:

```ts
import { Index } from "@upstash/vector";

export const index = new Index({
  url: process.env.UPSTASH_VECTOR_REST_URL,
  token: process.env.UPSTASH_VECTOR_REST_TOKEN,
})
```

The route handlers under `src/app/api` use it to upsert and query data, and [`src/pages/api/pages-test.ts`](./src/pages/api/pages-test.ts) does the same in the Pages Router.

## Local Development

First, install the dependencies with:

```
npm install
```

Then, create an index with an embedding model in the [Upstash Console](https://console.upstash.com/vector), create a `.env.local` file and fill the environment variables:

```
UPSTASH_VECTOR_REST_URL="***"
UPSTASH_VECTOR_REST_TOKEN="***"
```

Finally, run:

```
npm run dev
```

## Deployment

You can deploy with the [Vercel CLI](https://vercel.com/docs/cli):

```
npx vercel
```

Then, set the environment variables in your project, redeploy and start using the app on Vercel!
