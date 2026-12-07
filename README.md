# Next.js chatbot with long-term memory (Vercel AI SDK + Recallic)

A chatbot that remembers each user across chats, built with the [Vercel AI SDK](https://ai-sdk.dev) and
[Recallic](https://github.com/Recallic/Recallic). The memory is one middleware line, and Gemini's free tier is enough
to run it.

* **No LLM calls for memory.** Recallic stores and searches with small local models on your own server.
* **Honest:** when nothing it remembers answers the question, the model is told there is no record, so it says so
  instead of guessing.
* **Per user:** each user has their own memory.

The memory is in [`app/api/chat/route.ts`](app/api/chat/route.ts):

```ts
const model = wrapLanguageModel({
  model: google("gemini-2.5-flash"),
  middleware: recallicMemory({ apiKey: process.env.RECALLIC_SERVICE_KEY!, baseUrl: "http://localhost:8000" }),
});
// per request: streamText({ model, messages, providerOptions: { recallic: { userId } } })
```

## Run it

**1. Start Recallic** (Docker; the first start downloads its models, about 700 MB):

```bash
docker compose up -d
docker compose ps        # wait until it shows (healthy)
docker compose exec recallic python -m backend.tools.keys create --user my-chatbot --role service
```

The last command prints a key with role `service`, which can act for each of your app's users.

**2. Add your keys:**

```bash
cp .env.example .env.local
```

Fill in `GOOGLE_GENERATIVE_AI_API_KEY` (free at [Google AI Studio](https://aistudio.google.com/apikey)) and
`RECALLIC_SERVICE_KEY`.

**3. Start the app:**

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Try it

> **alice:** I just moved to Pune, and I'm vegetarian.
>
> *(New chat)*
>
> **alice:** Suggest one dinner idea near where I live.
> **AI:** *(a vegetarian place in Pune)*
>
> **bob:** Which city do I live in?
> **AI:** I don't have a record of which city you live in.

The second question is asked in a new chat, so the model only knows about Pune through Recallic.

## Make it yours

* **Another model:** swap `google(...)` for any AI SDK provider. The memory middleware doesn't change.
* **Real users:** pass your signed-in user's id as `userId` (the demo sends the "User" box).
* **Options** (`mode`, `limit`, `keepOnDecline`, ...): see
  [recallic-ai-sdk](https://www.npmjs.com/package/recallic-ai-sdk).
* **Deploying:** run Recallic on a server you control (any VPS with 2 GB of memory) and set `RECALLIC_URL`.

## Licence

This template: Apache-2.0. `recallic-ai-sdk` is Apache-2.0; the Recallic server is source-available under
FSL-1.1-ALv2 (each version becomes Apache-2.0 two years after release).
