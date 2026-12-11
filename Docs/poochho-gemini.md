# Poochho: the ask box, and the Gemini function behind it

The app can put a small "Poochho" box on a step: she types a question about the
screen in front of her and gets two or three sentences back in her language.

Nothing about it runs until you switch it on. Until then the box is not shown at
all, no key is anywhere in the repo, and the app is exactly what it is today.

## What is in the repo

- `supabase/functions/poochho/index.ts`: the function. It takes the question plus
  the current step, asks Gemini, and returns the answer. The key is read from the
  function's own environment, so it never reaches the phone.
- The app asks only when `NEXT_PUBLIC_POOCHHO=on` and Supabase is configured.

## Switching it on, in order

1. Get a Gemini API key from https://aistudio.google.com/apikey. Keep it out of
   this repo, out of `.env.local`, and out of any chat.

2. Put the key in the function's environment, not the app's:

   ```
   supabase secrets set GEMINI_API_KEY=your-key-here
   ```

   In the dashboard this is Edge Functions -> Secrets -> new secret, named
   `GEMINI_API_KEY`. Do this first: the function returns "not-configured" until
   the secret exists, and never spends a request without it.

3. Deploy the function:

   ```
   supabase functions deploy poochho
   ```

   It deploys with JWT checking on, which is what you want: only a signed-in
   person can spend your key. Do not turn that off.

4. Try it from a terminal, signed in with the publishable key and a session
   token (the app's own request is the same shape):

   ```
   curl -X POST "https://<project>.supabase.co/functions/v1/poochho" \
     -H "Authorization: Bearer <access token>" \
     -H "Content-Type: application/json" \
     -d '{"question":"Yeh rakam kahan likhni hai?","language":"hi","stepNumber":1,"stepInstruction":"Rakam wale khane mein 1250 likhiye."}'
   ```

   A good answer is two or three sentences in Hinglish about the amount box. If
   you get `{"error":"not-configured"}`, the secret is missing. If you get a 401,
   the token is missing or expired.

5. Tell the app the function is live by adding one line to `.env.local` (and to
   the hosting environment later):

   ```
   NEXT_PUBLIC_POOCHHO=on
   ```

   Restart the dev server. The box appears on a step for a signed-in user only.

## Turning it off again

Remove `NEXT_PUBLIC_POOCHHO` from the environment. The box disappears; the
function can stay deployed and unused, or be removed with
`supabase functions delete poochho`.

## What it costs and what it refuses

- One question is one small request to Gemini (`gemini-2.5-flash`), capped at 300
  output tokens. Cost is fractions of a paisa per question at current prices.
- The function refuses: no key (503), empty question (400), wrong method (405),
  and anything Gemini refuses is passed back as 502 without the key or the raw
  error in the response.
- The prompt tells the model to stay on the current screen, to answer in the
  chosen language, and never to ask for a PIN, OTP, password or card number.
