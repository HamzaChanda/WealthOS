import { z } from "zod"

// Called only from the server-side suggestion engine.
export async function generateStructuredReply<T>(prompt: string, schema: z.ZodType<T>): Promise<T> {
    const key = process.env.AI_API_KEY?.trim()
    if (!key) throw new Error("AI_API_KEY is missing")

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(90000),
        body: JSON.stringify({
            model: "openrouter/free",
            reasoning: { enabled: false },
            max_tokens: 1600,
            messages: [{ role: "user", content: prompt }],
            response_format: {
                type: "json_schema",
                json_schema: {
                    name: "wealthos_advice",
                    strict: true,
                    schema: z.toJSONSchema(schema),
                },
            },
        }),
    })

    if (!response.ok) throw new Error(`OpenRouter HTTP ${response.status}`)
    const result = await response.json()
    const content = result.choices?.[0]?.message?.content
    if (result.error || typeof content !== "string" || !content.trim()) {
        throw new Error("OpenRouter returned no advice")
    }
    try {
        return schema.parse(JSON.parse(content))
    } catch {
        throw new Error("OpenRouter returned invalid advice")
    }
}
