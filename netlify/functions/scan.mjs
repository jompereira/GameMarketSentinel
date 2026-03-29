export default async (req) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "ANTHROPIC_API_KEY not configured" }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }

  const today = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const prompt = `You are a game industry analyst. Today is ${today}. Search the web for the latest gaming industry data and return ONLY a raw JSON object (no markdown, no backticks, no explanation) with this exact structure:
{
  "summary": "2-3 sentence overview of current game industry sentiment",
  "scanDate": "${today}",
  "techTrends": [{ "name": "", "status": "hot|rising|emerging", "desc": "", "tags": [] }],
  "hypedGames": [{ "title": "", "hype": "high|extreme|massive", "desc": "", "platform": "" }],
  "underratedGenres": [{ "genre": "", "potential": "high|very high", "desc": "", "example": "" }],
  "genreHealth": [{ "genre": "", "score": 0, "trend": "up|stable|down", "note": "" }]
}
Include 4-5 items per array. Scores 0-100. Be specific and current. Output ONLY the JSON object.`;

  const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!anthropicRes.ok) {
    const err = await anthropicRes.text();
    return new Response(JSON.stringify({ error: `Anthropic error ${anthropicRes.status}: ${err}` }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }

  const data = await anthropicRes.json();
  let rawText = "";
  for (const block of data.content || []) {
    if (block.type === "text") rawText += block.text;
  }

  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) {
    return new Response(JSON.stringify({ error: "No JSON in response", raw: rawText.slice(0, 300) }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }

  return new Response(match[0], {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};

export const config = { path: "/api/scan" };
