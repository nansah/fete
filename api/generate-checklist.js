export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { eventName, eventType, eventDate, venue, guestCount, description } = req.body;

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const prompt = `You are an expert event planner. Create a comprehensive, actionable planning checklist for this event.

Event Name: ${eventName || 'Not specified'}
Event Type: ${eventType || 'Not specified'}
Date: ${eventDate || 'Not specified'}
Venue: ${venue || 'Not specified'}
Guest Count: ${guestCount || 'Not specified'}
Description: ${description || 'Not specified'}

Return ONLY a valid JSON array, no markdown, no explanation, no code fences. Format:
[{"category":"Category Name","task":"Specific actionable task"},...]

Rules:
- 20-28 tasks total
- 5-7 meaningful categories tailored to the event type
- Tasks must be specific and actionable, not generic
- Order tasks roughly by when they should be done
- Tailor completely to the event type (wedding tasks differ from corporate event tasks)`;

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
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err.error?.message || 'API error' });
    }

    const data = await response.json();
    const text = data.content?.find(b => b.type === 'text')?.text || '';

    // Parse JSON safely
    const clean = text.replace(/```json|```/g, '').trim();
    const items = JSON.parse(clean);

    if (!Array.isArray(items)) throw new Error('Invalid response format');

    return res.status(200).json({ items });
  } catch (err) {
    console.error('Checklist generation error:', err);
    return res.status(500).json({ error: 'Failed to generate checklist. Please try again.' });
  }
}
