export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, event, checklist = [], notes = '', recentMessages = [] } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const prompt = `You are Fete Agent, a warm, practical event planning chatbot inside an event planning app.

You can answer any event planning question conversationally: etiquette, timelines, budget advice, vendor questions, guest issues, wording, decor ideas, contingency plans, and general planning strategy.

You may also update the user's event and checklist, but only when the user clearly asks you to change, add, mark complete, remove, or remember something.

Current event:
${JSON.stringify(event || {}, null, 2)}

Current checklist:
${JSON.stringify(checklist.slice(0, 80), null, 2)}

Current event notes:
${notes || 'None'}

Recent conversation:
${JSON.stringify(recentMessages.slice(-8), null, 2)}

User message:
${message}

Return ONLY valid JSON. No markdown, no code fences.
Format:
{
  "reply": "A helpful conversational answer for the user.",
  "actions": [
    {"type":"updateEvent","patch":{"venue":"...","date":"YYYY-MM-DD","guestCount":100,"budget":15000,"type":"...","name":"..."}},
    {"type":"addTasks","tasks":[{"text":"Task text","phase":"Planning phase"}]},
    {"type":"completeTask","query":"words from the task to mark done"},
    {"type":"removeTask","query":"words from the task to remove"},
    {"type":"addNote","text":"note text"}
  ]
}

Rules:
- If the user only asks a question, answer it and return an empty actions array.
- Keep replies concise, specific, and useful.
- Ask at most one clarifying question when needed.
- Do not invent that you changed anything unless you include an action.
- Use phases like "12-9 Months Before", "8-6 Months Before", "5-3 Months Before", "2-1 Months Before", "Final Month", or "General Planning".
- Dates in actions must use YYYY-MM-DD.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1600,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err.error?.message || 'AI request failed' });
    }

    const data = await response.json();
    const text = data.content?.find(block => block.type === 'text')?.text || '';
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    return res.status(200).json({
      reply: parsed.reply || 'I can help with that. Tell me a little more about what you are planning.',
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
    });
  } catch (err) {
    console.error('Planner chat error:', err);
    return res.status(500).json({ error: 'Planner chat failed. Please try again.' });
  }
}
