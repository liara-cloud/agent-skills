---
name: use-liara-ai
description: Create and operate Liara AI workspaces and integrate Liara's OpenAI-compatible inference APIs. Use for workspace plans, routing preferences, AI API keys, model discovery, chat completions, embeddings, image generation or editing, speech-to-text, text-to-speech, streaming, usage, limits, or migrating an OpenAI SDK client to Liara AI.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Network access; account token for management and workspace AI key for inference
---

# Use Liara AI

Keep management and inference credentials separate, discover live models, and
make the smallest integration change supported by the selected model.

## Workflow

1. Determine whether the task is management or inference. Read
   [authentication](references/authentication.md) before handling credentials.
2. For a new workspace, query live plans and model availability, then confirm
   name, plan, team, provider-routing preference, limits, and cost before create.
3. For application integration, select a model from the live catalog and check
   its modalities, supported parameters, pricing, and workspace limits.
4. Choose the endpoint from [API endpoints](references/endpoints.md), and follow
   [integration](references/integration.md) for SDK configuration.
   For latency, cost, failures, or production-readiness work, follow
   [AI optimization](references/optimization.md).
5. Store only secret names in code examples. Ask the user to place actual keys
   in an environment secret or secret manager.
6. Test with the smallest safe request, then verify usage/activity. Avoid retrying
   expensive generation calls unless failure semantics prove no result was made.

## Approval requirements

Ask immediately before creating, resizing, unfreezing, or deleting a workspace;
creating, rotating, updating, or deleting a key; changing provider preferences
or limits; or sending a potentially expensive inference request. State expected
cost drivers such as model, tokens, images, audio duration, and output size.

## Data safety

Prompts, files, images, audio, generated output, and logs can contain private
data. Send only what the user authorized. Do not copy production data into a
test. Do not log request authorization, full sensitive prompts, or raw media.

## Completion

Report workspace, endpoint family, selected model, secret variable names,
integration/test result, and observed usage or limits. Never return account
tokens or AI API keys.
