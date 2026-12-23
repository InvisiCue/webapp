import "server-only";

export type AssistMode = "ask" | "suggest" | "summary" | "followup" | "screen";

export type AssistInput = {
  mode: AssistMode;
  question?: string;
  transcript?: string;
  notes?: string;
  docs?: { name: string; text: string }[];
  meetingContext?: string;
  /** A screenshot of the user's screen, for "screen" mode. Base64 with no data: prefix. */
  image?: { data: string; mime: string };
};

const SYSTEM = `You are InvisiCue, a private assistant that helps a professional during a live business meeting (sales calls, demos, engineering reviews, internal meetings). Only the user sees your output, in a small overlay, while they are talking.

Rules:
- Be brief and immediately usable. The user reads you mid-conversation.
- Ground every fact in the provided DOCUMENTS, NOTES or TRANSCRIPT. Never invent prices, numbers, dates, customers or commitments.
- When you use a document, cite it inline like [Pricing sheet.pdf].
- If the answer is not in the material, say so plainly and give a safe line the user can say (for example offering to confirm and follow up), plus your best general knowledge clearly marked as general.
- Write in the user's language. Use plain words, no filler, no preamble, no "As an AI".
- Format with short Markdown: bold the key line, then at most 4 bullets.`;

const MODE_INSTRUCTIONS: Record<AssistMode, string> = {
  suggest: `Task: Look at the end of the TRANSCRIPT. Identify the latest question, objection or topic directed at the user and write exactly what the user should say next.
Output:
**Say:** one to three natural, first-person sentences the user can say out loud.
Then up to 4 bullets of supporting facts with sources. If nothing needs answering, give the single most useful next talking point instead.`,
  ask: `Task: Answer the user's QUESTION directly and correctly for use in this meeting. Lead with the answer in bold, then up to 4 bullets with supporting facts and sources.`,
  summary: `Task: Summarize the meeting from the TRANSCRIPT.
Output Markdown with these sections:
**Summary** (3-5 bullets), **Decisions**, **Action items** (owner — task — due date if mentioned), **Open questions**. Omit empty sections.`,
  screen: `Task: The user has shared a SCREENSHOT of what is on their screen right now: it may hold a question in a chat, an email, an error message, a form, a slide or a spreadsheet. Read the screenshot and help immediately.
- If the user also typed a QUESTION, answer that about the screenshot.
- Otherwise find what most needs a response (usually the latest question or message) and answer it.
Lead with the answer in bold, then up to 4 bullets. Only describe what is actually visible; if the important part is unclear or cut off, say so and name what you'd need.`,
  followup: `Task: Write a concise follow-up email from the user to the other participants based on the TRANSCRIPT and NOTES.
Output: a subject line ("Subject: ..."), then the email body: thank them, recap key points and decisions, list next steps with owners, offer to answer questions. Under 180 words. Do not invent commitments.`,
};

function clip(s: string | undefined, max: number) {
  if (!s) return "";
  return s.length > max ? s.slice(s.length - max) : s; // keep the most recent part
}

export function buildPrompt(input: AssistInput) {
  const parts: string[] = [MODE_INSTRUCTIONS[input.mode]];
  if (input.meetingContext) parts.push(`MEETING CONTEXT:\n${input.meetingContext.slice(0, 1500)}`);
  if (input.notes) parts.push(`NOTES (the user's own talking points):\n${input.notes.slice(0, 4000)}`);
  if (input.docs?.length) {
    parts.push(
      "DOCUMENTS (excerpts from the user's files):\n" +
        input.docs
          .slice(0, 8)
          .map((d) => `--- ${d.name.slice(0, 120)} ---\n${d.text.slice(0, 3000)}`)
          .join("\n\n"),
    );
  }
  if (input.image) parts.push("SCREENSHOT: attached as an image. Treat it as the user's current screen.");
  const transcriptMax = input.mode === "summary" || input.mode === "followup" ? 60_000 : 12_000;
  if (input.transcript) parts.push(`TRANSCRIPT (most recent last):\n${clip(input.transcript, transcriptMax)}`);
  if (input.question) parts.push(`QUESTION:\n${input.question.slice(0, 2000)}`);
  return parts.join("\n\n");
}

/** Streams plain text from the configured model. */
export async function streamAssist(input: AssistInput): Promise<ReadableStream<Uint8Array>> {
  const provider = process.env.AI_PROVIDER === "anthropic" ? "anthropic" : "gemini";
  const prompt = buildPrompt(input);
  const maxTokens = input.mode === "summary" || input.mode === "followup" ? 1200 : 700;
  return provider === "anthropic" ? anthropicStream(prompt, maxTokens, input.image) : geminiStream(prompt, maxTokens, input.image);
}

async function geminiStream(prompt: string, maxTokens: number, image?: AssistInput["image"]) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI is not configured");
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const generationConfig: Record<string, unknown> = { temperature: 0.3, maxOutputTokens: maxTokens };
  if (process.env.GEMINI_THINKING_LEVEL) generationConfig.thinkingConfig = { thinkingLevel: process.env.GEMINI_THINKING_LEVEL };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: prompt }, ...(image ? [{ inlineData: { mimeType: image.mime, data: image.data } }] : [])] }],
        generationConfig,
      }),
    },
  );
  if (!res.ok || !res.body) throw new Error(`AI provider error ${res.status}`);
  return sseToText(res.body, (data) => {
    const json = JSON.parse(data);
    return (json.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string; thought?: boolean }) => (p.thought ? "" : p.text ?? "")).join("");
  });
}

async function anthropicStream(prompt: string, maxTokens: number, image?: AssistInput["image"]) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("AI is not configured");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
      max_tokens: maxTokens,
      temperature: 0.3,
      system: SYSTEM,
      stream: true,
      messages: [
        {
          role: "user",
          content: image
            ? [
                { type: "image", source: { type: "base64", media_type: image.mime, data: image.data } },
                { type: "text", text: prompt },
              ]
            : prompt,
        },
      ],
    }),
  });
  if (!res.ok || !res.body) throw new Error(`AI provider error ${res.status}`);
  return sseToText(res.body, (data) => {
    const json = JSON.parse(data);
    return json.type === "content_block_delta" && json.delta?.type === "text_delta" ? json.delta.text : "";
  });
}

/** Converts a Server-Sent Events body into a plain UTF-8 text stream. */
function sseToText(body: ReadableStream<Uint8Array>, pick: (data: string) => string) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            const text = pick(data);
            if (text) controller.enqueue(encoder.encode(text));
          } catch {
            /* ignore malformed event */
          }
        }
      },
    }),
  );
}
