# CaseBox Utility Tools — Integration Gap Analysis

## Current baseline

The unified Next.js application, Clerk authentication, Neon wallet schema, job APIs, Vercel deployment and VPS backend are in place. The reference applications are preserved in the repository for feature integration.

## Feature matrix

| Area | Current state | Required integration |
| --- | --- | --- |
| Converter catalogue | Partial | Implement the eight UmthethX tools with individual controls, validation, progress, results, merge and split workflows. |
| Converter processing | Partial | Move reusable processing logic behind VPS jobs; connect upload, status, download and cleanup to the wallet. |
| QR generator | Incorrect tariff display | Make QR generation free and remove the 15-credit charge. |
| Word Counter | Partial | Add all six statistics, copy/clear, keyword highlighting and responsive output. |
| Keyword Density | Missing | Add frequency, density percentage, threshold controls and highlighted source text. |
| Text to Speech | Missing | Add language, voice/tempo controls, generation status, MP3 playback and download. |
| Similarity Checker | Partial | Preserve four inputs and pairwise scores; add shared phrases, grammar findings and downloadable analysis. |
| NoteMaker | Partial | Consolidate HARTSC-GPT and CaseBox templates into the 35-template catalogue, with audience, title, instructions, source bundle and structured output controls. |
| Credit wallet | Partial | Enforce atomic reservation, completion, refund and ledger entries for every processing job. |
| File handling | Partial | Add signed uploads, MIME/size validation, 24-hour retention and cleanup jobs on the VPS. |
| Dashboard | Partial | Add wallet balance, job history, transaction history, downloads and expiry visibility. |

## Implementation order

1. Define the canonical tool catalogue, tariffs and request/response contracts.
2. Finish WEB 2 text tools: six-stat counter, keyword density, TTS and full similarity results.
3. Consolidate WEB 3 NoteMaker templates and connect generation to VPS jobs.
4. Finish each WEB 1 converter workflow and backend processing adapter.
5. Add shared job lifecycle, credit refund handling, file cleanup and dashboard history.
6. Test each tool locally, against the VPS health/jobs API and through the production Vercel deployment.

## Acceptance rule

A feature is complete only when the customer can submit real input, see processing state, receive a usable result, download it where applicable, and see the correct wallet ledger entry. Visual similarity alone is not considered completion.
