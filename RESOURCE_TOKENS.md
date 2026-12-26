# Four-hour resource-token limits

Every website receives a default allowance of 100 resource tokens. A bucket reloads four hours after its window starts. The browser displays the remaining balance and a live countdown. A request that would exceed its balance is rejected with HTTP `429` and a `Retry-After` value.

These are application resource tokens, not OpenAI text tokens and not a cryptocurrency. Costs are weighted estimates derived from the main CPU and RAM drivers of each feature:

| Website feature | Default cost |
| --- | ---: |
| HARTSC-GPT / LRW-GPT note generation | 20 base + 5 per 25,000 extracted characters; maximum 50 |
| Casebox Utility speech generation | 6 base + 2 per 10,000 characters; maximum 40 |
| Casebox Utility light conversion | 4 CPU base + file-count and memory weights |
| Casebox Utility Office/archive conversion | 8 CPU base + file-count and memory weights |
| Casebox Utility OCR/PDF/image/audio/video conversion | 12 CPU base + file-count and memory weights |
| Casebox Utility AI NoteMaker | 20 base + 3 per 5 MB uploaded; maximum 50 |

Casebox Utility adds two tokens for every 10 MB of conversion input and one token per input file. This prevents a large conversion from costing the same as a tiny text transformation.

Set `RESOURCE_TOKEN_CAPACITY` in each Flask application's environment to change its allowance. Casebox Utility uses `CONVERTER_USAGE_LIMIT`, `CONVERTER_IP_USAGE_LIMIT`, `AI_NOTEMAKER_USAGE_LIMIT`, and `AI_NOTEMAKER_IP_USAGE_LIMIT`. Keep both window variables at `14400` for four hours.

All applications store balances in Supabase `resource_token_buckets` through the atomic `use_resource_tokens` database function. Signed-in usage is keyed to the verified Supabase user ID, so the balance follows the account across devices and server instances. Anonymous usage is keyed to a stable browser/device or network identity.

Apply `supabase/migrations/0002_resource_token_buckets.sql` to the Supabase project before deploying, and configure the server-only `SUPABASE_SERVICE_ROLE_KEY`. Never expose that key in browser code. Each deployment also needs a long random `RESOURCE_TOKEN_SUBJECT_SECRET` (Casebox Utility) or `FLASK_SECRET_KEY` (Flask applications).
