# Authentication and test payments

Each top-level product has its own integration and environment template. Configure each deployed site separately.

## Supabase

1. Create or select a Supabase project and copy its project URL and anonymous key into the app's `.env` file.
2. In Authentication > Providers, enable Phone, Google, and Azure (Microsoft). Configure an SMS provider for phone OTP.
3. Add each production origin and its callback paths to the Supabase redirect allow-list. The current browser flow returns to the page that started sign-in.
4. Phone numbers must use E.164 international format (`+` plus country code and subscriber number), such as `+2348012345678`.

## Flutterwave test mode

1. Copy a Flutterwave test secret key (its prefix contains `_TEST`) into `FLW_SECRET_KEY`.
2. Set a different random webhook secret for every deployed app and configure the matching webhook URL: `/api/flutterwave/webhook`.
3. Set the amount and currency in server environment variables. Users cannot supply or alter these values.
4. Set the application's public base URL correctly at the hosting layer; payment redirects are derived from each incoming request.

The apps use Flutterwave Standard checkout because raw direct card charge requires PCI DSS certification. Every successful browser redirect is re-checked with Flutterwave's transaction verification endpoint for status, reference, currency, and minimum amount.
