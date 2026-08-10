// import { ClientSecretCredential } from "@azure/identity";

// const tenantId = process.env.AZURE_AD_TENANT_ID!;
// const clientId = process.env.AZURE_AD_CLIENT_ID!;
// const clientSecret = process.env.AZURE_AD_CLIENT_SECRET!;
// const scope = process.env.AZURE_FOUNDRY_SCOPE || "https://ai.azure.com/.default";
// const projectEndpoint = process.env.AZURE_FOUNDRY_PROJECT_ENDPOINT!;
// const agentId = process.env.AZURE_FOUNDRY_AGENT_ID!;
// const apiVersion = process.env.AZURE_FOUNDRY_API_VERSION || "2025-05-01";

// const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);

// async function getAccessToken(): Promise<string> {
//   const token = await credential.getToken(scope);
//   if (!token) throw new Error("Failed to acquire Foundry access token");
//   return token.token;
// }

// async function foundryFetch(path: string, init: RequestInit = {}) {
//   const token = await getAccessToken();
//   const url = `${projectEndpoint.replace(/\/$/, "")}${path}${
//     path.includes("?") ? "&" : "?"
//   }api-version=${apiVersion}`;

//   const res = await fetch(url, {
//     ...init,
//     headers: {
//       Authorization: `Bearer ${token}`,
//       "Content-Type": "application/json",
//       ...(init.headers ?? {}),
//     },
//   });

//   if (!res.ok) {
//     const body = await res.text().catch(() => "");
//     throw new Error(`Foundry API error ${res.status}: ${body}`);
//   }
//   return res.json();
// }

// /** Creates a new conversation thread. */
// export async function createThread(): Promise<string> {
//   const data = await foundryFetch("/threads", { method: "POST", body: "{}" });
//   return data.id as string;
// }

// /** Adds a user message to a thread. */
// export async function addMessage(threadId: string, content: string) {
//   await foundryFetch(`/threads/${threadId}/messages`, {
//     method: "POST",
//     body: JSON.stringify({ role: "user", content }),
//   });
// }

// /** Starts a run of the agent against the thread and polls until it finishes. */
// export async function runAgent(threadId: string): Promise<void> {
//   const run = await foundryFetch(`/threads/${threadId}/runs`, {
//     method: "POST",
//     body: JSON.stringify({ assistant_id: agentId }),
//   });

//   let status = run.status as string;
//   let runId = run.id as string;
//   const terminal = new Set(["completed", "failed", "cancelled", "expired"]);

//   while (!terminal.has(status)) {
//     await new Promise((r) => setTimeout(r, 1000));
//     const check = await foundryFetch(`/threads/${threadId}/runs/${runId}`);
//     status = check.status;
//   }

//   if (status !== "completed") {
//     throw new Error(`Agent run ended with status: ${status}`);
//   }
// }

// /** Fetches the most recent assistant message text from a thread. */
// export async function getLatestReply(threadId: string): Promise<string> {
//   const data = await foundryFetch(`/threads/${threadId}/messages?limit=10&order=desc`);
//   const messages = data.data as Array<{
//     role: string;
//     content: Array<{ type: string; text?: { value: string } }>;
//   }>;

//   const assistantMsg = messages.find((m) => m.role === "assistant");
//   if (!assistantMsg) return "";

//   return assistantMsg.content
//     .filter((c) => c.type === "text" && c.text)
//     .map((c) => c.text!.value)
//     .join("\n");
// }

// /** High-level helper: send one message, get one reply, in a fresh thread each call. */
// export async function askAgent(message: string, threadId?: string) {
//   const tid = threadId ?? (await createThread());
//   await addMessage(tid, message);
//   await runAgent(tid);
//   const reply = await getLatestReply(tid);
//   return { threadId: tid, reply };
// }


import { ClientSecretCredential } from "@azure/identity";
import { AIProjectClient } from "@azure/ai-projects";

const credential = new ClientSecretCredential(
  process.env.AZURE_AD_TENANT_ID!,
  process.env.AZURE_AD_CLIENT_ID!,
  process.env.AZURE_AD_CLIENT_SECRET!
);

const endpoint = process.env.AZURE_FOUNDRY_PROJECT_ENDPOINT!;
const agentName = process.env.AZURE_FOUNDRY_AGENT_NAME!;
const agentVersion = process.env.AZURE_FOUNDRY_AGENT_VERSION || undefined;

const projectClient = new AIProjectClient(endpoint, credential);
const openAIClient = projectClient.getOpenAIClient();

export async function askAgent(message: string, conversationId?: string) {
  const conversation =
    conversationId != null
      ? { id: conversationId }
      : await openAIClient.conversations.create({
          items: [{ type: "message", role: "user", content: message }],
        });

  if (conversationId != null) {
    await openAIClient.conversations.items.create(conversation.id, {
      items: [{ type: "message", role: "user", content: message }],
    });
  }

  const response = await openAIClient.responses.create(
    { conversation: conversation.id },
    {
      body: {
        agent_reference: {
          name: agentName,
          ...(agentVersion ? { version: agentVersion } : {}),
          type: "agent_reference",
        },
      },
    }
  );

  return {
    reply: response.output_text ?? "",
    threadId: conversation.id,
  };
}