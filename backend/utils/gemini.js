const TIMEOUT_MS = 20000;
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

//asks Gemini for JSON that follows the given schema
export async function askGemini({ system, messages, schema }) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        const error = new Error("GEMINI_API_KEY is not set");
        error.code = "NOT_CONFIGURED";
        throw error;
    }

    const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            signal: AbortSignal.timeout(TIMEOUT_MS),
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: system }] },
                contents: messages.map(({ role, text }) => ({
                    role: role === "assistant" ? "model" : "user",
                    parts: [{ text }],
                })),
                generationConfig: {
                    temperature: 0.2,
                    maxOutputTokens: 1024,
                    responseMimeType: "application/json",
                    responseSchema: schema,
                },
            }),
        }
    );

    if (!response.ok) {
        const error = new Error(`Gemini returned ${response.status}`);
        error.code = response.status === 429 ? "BUSY" : "FAILED";
        throw error;
    }

    const body = await response.json();
    const text = (body?.candidates?.[0]?.content?.parts || [])
        .filter((part) => !part.thought)
        .map((part) => part.text || "")
        .join("");
    return JSON.parse(text);
}
