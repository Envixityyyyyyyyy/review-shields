export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/review" && request.method === "POST") {
      try {
        const key = (env.GROQ_API_KEY || "").trim();
        if (!key) {
          return new Response(JSON.stringify({ review: "Error: GROQ_API_KEY missing" }), {
            headers: { "Content-Type": "application/json" }
          });
        }
        const { notes } = await request.json();
        const host = ["api", "groq", "com"].join(".");
        const response = await fetch(`https://${host}/openai/v1/chat/completions`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${key}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-120b",
            temperature: 0.9,
            messages: [
              {
                role: "system",
                content: "Write a casual 1-to-2 sentence Google review from the user's notes. Write like a normal everyday person typing on their phone right after visiting. Rules: NO em-dashes (—), NO exclamation spam, NO AI buzzwords (never use words like 'gem', 'spot', 'craving', 'flavorful', 'no-fuss', 'top-notch', 'delightful', or 'highly recommend'). Keep it simple, genuine, and slightly imperfect like a real human."
              },
              { role: "user", content: notes }
            ]
          })
        });
        const text = await response.text();
        if (!response.ok) {
          return new Response(JSON.stringify({ review: `Groq ${response.status}: ${text}` }), {
            headers: { "Content-Type": "application/json" }
          });
        }
        const data = JSON.parse(text);
        return new Response(JSON.stringify({ review: data.choices[0].message.content }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ review: "Error: " + err.message }), {
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
