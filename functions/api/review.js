export async function onRequestPost(context) {
  const { notes } = await context.request.json();

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${context.env.GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: "Write a short, natural 2-sentence Google review based on the customer's notes. Sound like a real local customer, not a robot."
        },
        { role: "user", content: notes }
      ]
    })
  });

  const data = await response.json();
  return new Response(JSON.stringify({ review: data.choices[0].message.content }), {
    headers: { "Content-Type": "application/json" }
  });
}
