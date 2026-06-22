import { useState } from 'react';
import { Bot, Calendar, CheckSquare, Loader, Send, Sparkles, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STARTER_MESSAGES = [
  {
    role: 'agent',
    text: 'Hi, I am your Fete planning chatbot. Ask me planning questions, talk through ideas, or tell me what to update in your event and checklist.',
  },
];

function inferPhase(text) {
  const lower = text.toLowerCase();
  if (/venue|budget|vision|guest list|planner|date/.test(lower)) return '12-9 Months Before';
  if (/vendor|photo|video|cater|flor|music|dj|invitation|save/.test(lower)) return '8-6 Months Before';
  if (/menu|rental|decor|attire|transport|hotel|registry/.test(lower)) return '5-3 Months Before';
  if (/seating|timeline|rsvp|final count|license|fitting/.test(lower)) return '2-1 Months Before';
  if (/confirm|pickup|payment|pack|rehears|day-of|final/.test(lower)) return 'Final Month';
  return 'General Planning';
}

function cleanValue(value) {
  return String(value || '').replace(/[.!?]+$/g, '').replace(/^["']|["']$/g, '').trim();
}

function fallbackReply(text) {
  const lower = text.toLowerCase();
  if (/budget|cost|spend/.test(lower)) {
    return 'A good budget approach is to pick your top three priorities first, then protect those numbers before trimming nice-to-haves. Venue, food, and photo/video usually need the clearest guardrails.';
  }
  if (/timeline|schedule|run of show|day of/.test(lower)) {
    return 'Start with the fixed moments first: guest arrival, ceremony or main program, food service, speeches, entertainment, and end time. Then add setup, vendor arrivals, photos, transitions, and buffer time.';
  }
  if (/vendor|photographer|cater|florist|dj|venue/.test(lower)) {
    return 'When comparing vendors, ask about availability, package details, setup/breakdown, payment schedule, cancellation terms, overtime fees, and what they need from the venue.';
  }
  if (/guest|rsvp|invite|invitation/.test(lower)) {
    return 'For guests, the cleanest system is one master list with RSVP status, meal needs, plus-ones, table notes, and contact info. Give yourself a firm RSVP deadline with one follow-up window.';
  }
  return 'I can answer planning questions and help update your event. Try asking about budget, timeline, vendors, invitations, etiquette, decor ideas, or what to do next.';
}

export default function PlannerAgent({ setPage }) {
  const {
    activeEvent,
    setEvents,
    checklists,
    setChecklists,
    eventNotes,
    setEventNotes,
    showToast,
  } = useApp();
  const [messages, setMessages] = useState(STARTER_MESSAGES);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);

  const list = activeEvent ? checklists[activeEvent.id] || [] : [];
  const doneCount = list.filter(task => task.done).length;

  if (!activeEvent) {
    return (
      <div className="page-content">
        <div className="card empty-state">
          <Bot size={40} />
          <h3>No event selected</h3>
          <p>Create or select an event so your planning agent has something to help with.</p>
        </div>
      </div>
    );
  }

  function updateEvent(patch) {
    setEvents(prev => prev.map(event => (
      event.id === activeEvent.id ? { ...event, ...patch } : event
    )));
  }

  function addTasks(tasks) {
    const now = Date.now();
    const newTasks = tasks
      .filter(task => task?.text || typeof task === 'string')
      .map((task, index) => {
        const text = typeof task === 'string' ? task : task.text;
        return {
          id: `agent_${now}_${index}`,
          text,
          phase: task.phase || inferPhase(text),
          done: false,
        };
      });

    if (!newTasks.length) return 0;

    setChecklists(prev => ({
      ...prev,
      [activeEvent.id]: [...(prev[activeEvent.id] || []), ...newTasks],
    }));

    return newTasks.length;
  }

  function completeMatchingTask(query) {
    const lower = query.toLowerCase();
    let matched = '';

    setChecklists(prev => {
      const current = prev[activeEvent.id] || [];
      const next = current.map(task => {
        if (!matched && task.text.toLowerCase().includes(lower)) {
          matched = task.text;
          return { ...task, done: true };
        }
        return task;
      });
      return { ...prev, [activeEvent.id]: next };
    });

    return matched;
  }

  function removeMatchingTask(query) {
    const lower = query.toLowerCase();
    let matched = '';

    setChecklists(prev => {
      const current = prev[activeEvent.id] || [];
      const next = current.filter(task => {
        const isMatch = !matched && task.text.toLowerCase().includes(lower);
        if (isMatch) matched = task.text;
        return !isMatch;
      });
      return { ...prev, [activeEvent.id]: next };
    });

    return matched;
  }

  function addNote(text) {
    setEventNotes(prev => ({
      ...prev,
      [activeEvent.id]: `${prev[activeEvent.id] || ''}${prev[activeEvent.id] ? '\n' : ''}${text}`,
    }));
  }

  function applyActions(actions = []) {
    let changeCount = 0;

    actions.forEach(action => {
      if (!action || !action.type) return;

      if (action.type === 'updateEvent' && action.patch) {
        updateEvent(action.patch);
        changeCount += 1;
      }

      if (action.type === 'addTasks' && Array.isArray(action.tasks)) {
        changeCount += addTasks(action.tasks);
      }

      if (action.type === 'completeTask' && action.query) {
        if (completeMatchingTask(cleanValue(action.query))) changeCount += 1;
      }

      if (action.type === 'removeTask' && action.query) {
        if (removeMatchingTask(cleanValue(action.query))) changeCount += 1;
      }

      if (action.type === 'addNote' && action.text) {
        addNote(action.text);
        changeCount += 1;
      }
    });

    if (changeCount) showToast('Planner updated');
  }

  async function getAgentReply(text, nextMessages) {
    try {
      const res = await fetch('/api/planner-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          event: activeEvent,
          checklist: list,
          notes: eventNotes[activeEvent.id] || '',
          recentMessages: nextMessages.map(message => ({
            role: message.role,
            text: message.text,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Planner chat failed');

      applyActions(data.actions);
      return data.reply;
    } catch (err) {
      return fallbackReply(text);
    }
  }

  async function sendMessage(nextText = input) {
    const text = nextText.trim();
    if (!text || thinking) return;

    setInput('');
    const userMessage = { role: 'user', text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setThinking(true);

    const reply = await getAgentReply(text, nextMessages);
    setMessages(prev => [...prev, { role: 'agent', text: reply }]);
    setThinking(false);
  }

  return (
    <div className="page-content planner-agent-page">
      <div className="planner-agent-hero">
        <div>
          <span className="tag">AI Planning Chatbot</span>
          <h2>Ask anything about the event</h2>
          <p>Get answers, talk through decisions, draft ideas, and update event details or checklist tasks when you want.</p>
        </div>
        <div className="planner-agent-stats">
          <div>
            <Calendar size={16} />
            <span>{activeEvent.date || 'No date'}</span>
          </div>
          <div>
            <CheckSquare size={16} />
            <span>{doneCount}/{list.length} done</span>
          </div>
        </div>
      </div>

      <div className="planner-agent-layout">
        <section className="card planner-chat-card">
          <div className="planner-chat-header">
            <div className="planner-agent-avatar"><Bot size={20} /></div>
            <div>
              <h3>Fete Agent</h3>
              <p>{activeEvent.name}</p>
            </div>
          </div>

          <div className="planner-chat-messages">
            {messages.map((message, index) => (
              <div key={index} className={`planner-message ${message.role}`}>
                {message.text}
              </div>
            ))}
            {thinking && (
              <div className="planner-message agent">
                <span className="planner-thinking"><Loader size={14} /> Thinking...</span>
              </div>
            )}
          </div>

          <div className="planner-quick-actions">
            {[
              'What should I focus on this week?',
              'How should I structure the day-of timeline?',
              'Add tasks for vendor follow-ups',
            ].map(action => (
              <button key={action} type="button" onClick={() => sendMessage(action)} disabled={thinking}>
                {action}
              </button>
            ))}
          </div>

          <form
            className="planner-chat-input"
            onSubmit={event => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder="Ask a question or tell the agent what to update..."
              disabled={thinking}
            />
            <button type="submit" aria-label="Send message" disabled={thinking}>
              <Send size={18} />
            </button>
          </form>
        </section>

        <aside className="planner-agent-panel">
          <div className="card planner-summary-card">
            <div className="planner-card-title">
              <Sparkles size={16} />
              Event Snapshot
            </div>
            <dl>
              <div><dt>Type</dt><dd>{activeEvent.type || 'Not set'}</dd></div>
              <div><dt>Venue</dt><dd>{activeEvent.venue || 'Not set'}</dd></div>
              <div><dt>Guests</dt><dd>{activeEvent.guestCount || 0}</dd></div>
              <div><dt>Budget</dt><dd>${Number(activeEvent.budget || 0).toLocaleString()}</dd></div>
            </dl>
          </div>

          <div className="card planner-summary-card">
            <div className="planner-card-title">
              <Wand2 size={16} />
              Try Asking
            </div>
            <button onClick={() => sendMessage('What are the most important things I should do next?')} disabled={thinking}>Next steps</button>
            <button onClick={() => sendMessage('What questions should I ask my venue?')} disabled={thinking}>Venue questions</button>
            <button onClick={() => sendMessage('Help me think through my budget priorities.')} disabled={thinking}>Budget advice</button>
            <button onClick={() => setPage?.('checklist')}>Open checklist</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
