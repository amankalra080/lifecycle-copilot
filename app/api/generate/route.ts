import { NextResponse } from "next/server";
import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.warn("OPENAI_API_KEY is not set in .env.local");
}

const client = new OpenAI({
  apiKey,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      productName,
      lifecycleStage,
      persona,
      tone,
      additionalContext,
    } = body;

    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is missing. Check your .env.local file.");
    }

    const prompt = `
You are a senior lifecycle marketing manager and MarTech architect.

Generate a structured plan for:
- Product: ${productName}
- Lifecycle stage: ${lifecycleStage}
- Persona: ${persona}
- Tone/constraints: ${tone}
- Additional context: ${additionalContext || "N/A"}

Return the output in this structure:

1) SEGMENTATION LOGIC
- Clear inclusion criteria
- Exclusion criteria
- Example SQL or pseudo-SQL for a CDP or Braze audience

2) CHANNEL STRATEGY
- Channels (email, push, in-app, SMS, on-device)
- Recommended sequence (touch 1, touch 2, touch 3)
- Timing & frequency

3) MESSAGE FRAMEWORK
- 3–5 subject line / push title options
- 3–5 body copy options
- CTA suggestions
- Variants for A/B test (what changes and why)

4) METRICS & EXPERIMENT DESIGN
- Primary KPI(s)
- Secondary & guardrail metrics
- Suggested experiment design (control vs treatment, sample size considerations)

5) IMPLEMENTATION NOTES
- MarTech considerations (e.g. Braze, Iterable, Salesforce MC)
- Privacy & consent considerations
- Data dependencies + flags needed (e.g. opt-out, region, platform)
`;

    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert lifecycle marketer and MarTech architect. Be concrete, structured, and pragmatic.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    });

    const message = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ result: message });
  } catch (err: any) {
    console.error("Error in /api/generate:", err);
    return new NextResponse(
      err?.message || "Internal Server Error",
      { status: 500 }
    );
  }
}
