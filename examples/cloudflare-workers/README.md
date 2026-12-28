# Upstash Vector & Cloudflare Workers Example

In this example, you can find how you can use Upstash Vector with Cloudflare Workers.

The client is initialized in [`src/index.ts`](./src/index.ts) like:

```ts
export default {
  async fetch(request, env, ctx): Promise<Response> {

    const index = new Index({
      url: env.UPSTASH_VECTOR_REST_URL,
      token: env.UPSTASH_VECTOR_REST_TOKEN,
      cache: false,
    })

    // ...
  }
}
```

## Local Development

First, install the dependencies with:

```
npm install
```

Then, create an index with an embedding model in the [Upstash Console](https://console.upstash.com/vector), create a `.dev.vars` file and fill the environment variables:

```
UPSTASH_VECTOR_REST_URL="***"
UPSTASH_VECTOR_REST_TOKEN="***"
```

Finally, run:

```
npm run dev
```

## Deployment

You can deploy with:

```
npm run deploy
```

Then, set the credentials as secrets and start using the app on Cloudflare:

```
npx wrangler secret put UPSTASH_VECTOR_REST_URL
npx wrangler secret put UPSTASH_VECTOR_REST_TOKEN
```
