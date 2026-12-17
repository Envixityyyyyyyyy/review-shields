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
            model: "llama-3.1-8b-instant",
            messages: [
              {
                role: "system",
                content: "Write a short, natural 2-sentence Google review based on the customer's notes. Sound like a real local customer, not a robot."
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
