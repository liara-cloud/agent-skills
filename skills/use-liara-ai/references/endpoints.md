# Liara AI endpoints

## Management

The management base URL is `https://ai.liara.ir`. Documented resources include:

- `/v1/workspaces` and `/v1/workspaces/{workspaceID}`;
- workspace availability, resize, unfreeze, free tokens, model limits, activity,
  and provider preferences;
- `/v1/keys` and `/v1/keys/{keyID}`;
- `/v1/models`, `/v1/models/{modelID}`, and filtered `/v2/models`;
- usage/log and playground APIs documented by Liara.

Management calls require the Liara account API token. Query the current schema
for request bodies and live catalogs before a write.

## Inference

Base URL: `https://ai.liara.ir/api/{workspaceID}/v1`

| Capability | Path |
| --- | --- |
| Models visible to inference | `/models` |
| Chat completions and streaming | `/chat/completions` |
| Embeddings | `/embeddings` |
| Image generation | `/images/generations` |
| Image editing | `/images/edits` |
| Speech to text | `/audio/transcriptions` |
| Text to speech | `/audio/speech` |

Inference calls require an AI API key. Model capabilities vary. Select a model
whose live metadata supports the intended endpoint and parameters.
