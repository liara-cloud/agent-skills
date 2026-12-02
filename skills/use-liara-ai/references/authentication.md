# Liara AI authentication

Liara AI has two different bearer credentials. They are not interchangeable.

| Surface | Base URL | Credential |
| --- | --- | --- |
| Workspace, key, model, activity, limits, and other management APIs | `https://ai.liara.ir` | Liara account API token |
| Chat, embeddings, images, transcription, and speech | `https://ai.liara.ir/api/{workspaceID}/v1` | workspace-scoped AI API key |

Both are sent as:

```text
Authorization: Bearer <secret>
```

Recommended local names:

```text
LIARA_API_TOKEN       # account management only
LIARA_AI_API_KEY      # inference only
LIARA_AI_WORKSPACE_ID # not a secret, but keep configurable
```

Never expose a key to browser code or commit it to source control. For server
applications, load it from the deployment environment. When creating a key,
show its value only through the user's trusted secret-storage workflow. If a key
appears in chat, logs, screenshots, shell history, or git history, rotate it.
