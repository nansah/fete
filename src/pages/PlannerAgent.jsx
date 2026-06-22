import { useMemo, useState } from 'react';
import { Bot, Calendar, CheckSquare, Send, Sparkles, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const DEFAULT_PHASES = [
  '12-9 Months Before',
  '8-6 Months Before',
  '5-3 Months Before',
  '2-1 Months Before',
  'Final Month',
];

const COMMON_TASKS = {
  wedding: [
    'Confirm ceremony and reception timeline',
    'Book photographer and videographer',
    'Finalize guest list and mailing addresses',
    'Schedule menu tasting with caterer',
    'Create seating chart draft',
  ],
  birthday: [
    'Choose party theme and color palette',
    'Book venue or confirm home setup plan',
    'Order cake and dessert table items',
    'Send invitations to guests',
    'Plan music, activities, and party flow',
  ],
  corporate: [
    'Confirm event goals and run of show',
    'Book venue and A/V support',
    'Create attendee registration list',
    'Confirm catering and dietary needs',
    'Prepare speaker or sponsor materials',
  ],
  shower: [
    'Choose shower theme and decor direction',
    'Build guest list with host approvals',
    'Send invitations and registry details',
    'Plan games, gifts, and activity flow',
    'Confirm menu and dessert order',
  ],
  default: [
    'Confirm event date, venue, and guest count',
    'Build vendor shortlist and collect quotes',
    'Send invitations or save-the-dates',
    'Create day-of timeline',
    'Review budget and priority items',
  ],
};

const STARTER_MESSAGES = [
  {
    role: 'agent',
    text: 'Hi, I am your Fete planning agent. Tell me what changed or what you want handled, and I can update your event details or checklist right here.',
  },
];

function cleanValue(value) {
  return value
    .replace(/[.!?]+$/g, '')
    .replace(/^["']|["']$/g, '')
    .trim();
}

function formatDateInput(value) {
  const trimmed = cleanValue(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const dd = String(parsed.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function inferPhase(text) {
  const lower = text.toLowerCase();
  if (/venue|budget|vision|guest list|planner|date/.test(lower)) return DEFAULT_PHASES[0];
  if (/vendor|photo|video|cater|flor|music|dj|invitation|save/.test(lower)) return DEFAULT_PHASES[1];
  if (/menu|rental|decor|attire|transport|hotel|registry/.test(lower)) return DEFAULT_PHASES[2];
  if (/seating|timeline|rsvp|final count|license|fitting/.test(lower)) return DEFAULT_PHASES[3];
  if (/confirm|pickup|payment|pack|rehears|day-of|final/.test(lower)) return DEFAULT_PHASES[4];
  return 'General Planning';
}

function splitTasks(raw) {
  return raw
    .split(/\n|;|,(?=\s)|\s+\+\s+/)
    .map(task => cleanValue(task.replace(/^(and|also)\s+/i, '')))
    .filter(Boolean);
}

function pickCommonTasks(type = '') {
  const lower = type.toLowerCase();
  if (lower.includes('wedding')) return COMMON_TASKS.wedding;
  if (lower.includes('birthday')) return COMMON_TASKS.birthday;
  if (lower.includes('corporate')) return COMMON_TASKS.corporate;
  if (lower.includes('shower')) return COMMON_TASKS.shower;
  return COMMON_TASKS.default;
}

function getMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return cleanValue(match[1]);
  }
  return '';
}

export default function PlannerAgent({ setPage }) {
  const {
    activeEvent,
    setEvents,
    checklists,
    setChecklists,
    setEventNotes,
    showToast,
  } = useApp();
  const [messages, setMessages] = useState(STARTER_MESSAGES);
  const [input, setInput] = useState('');

  const list = activeEvent ? checklists[activeEvent.id] || [] : [];
  const doneCount = list.filter(task => task.done).length;
  const suggestedTasks = useMemo(() => pickCommonTasks(activeEvent?.type), [activeEvent?.type]);

  if (!activeEvent) {
    return (
      <div className="page-content">
        <div className="card empty-state">
          <Bot size={40} />
          <h3>No event selected</h3>
          <p>Create or select an event so your planning agent has something to update.</p>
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
    const newTasks = tasks.map((task, index) => ({
      id: `agent_${now}_${index}`,
      text: task,
      phase: inferPhase(task),
      done: false,
    }));
    setChecklists(prev => ({
      ...prev,
      [activeEvent.id]: [...(prev[activeEvent.id] || []), ...newTasks],
    }));
    return newTasks;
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

  function buildResponse(text) {
    const lower = text.toLowerCase();
    const updates = {};
    const notes = [];

    const venue = getMatch(text, [
      /(?:venue|location)\s+(?:is|to|at|as)\s+(.+)/i,
      /(?:move|change)\s+(?:the\s+)?(?:venue|location)\s+to\s+(.+)/i,
    ]);
    if (venue) {
      updates.venue = venue;
      notes.push(`Venue set to ${venue}.`);
    }

    const dateText = getMatch(text, [
      /(?:date|event date)\s+(?:is|to|for|on)\s+([A-Za-z0-9,\s/-]+)/i,
      /(?:move|change|reschedule)\s+(?:the\s+)?(?:date|event)\s+to\s+([A-Za-z0-9,\s/-]+)/i,
    ]);
    if (dateText) {
      const date = formatDateInput(dateText);
      if (date) {
        updates.date = date;
        notes.push(`Date updated to ${date}.`);
      } else {
        notes.push('I saw a date change, but I could not read the date. Try a format like 2026-07-12.');
      }
    }

    const guestCount = getMatch(text, [
      /(?:guest count|guests|people|attendees)\s+(?:is|to|at|around)?\s*(\d+)/i,
      /(\d+)\s+(?:guests|people|attendees)/i,
    ]);
    if (guestCount) {
      updates.guestCount = Number(guestCount);
      notes.push(`Guest count updated to ${guestCount}.`);
    }

    const budget = getMatch(text, [
      /(?:budget)\s+(?:is|to|at|around)?\s*\$?([\d,]+)/i,
      /\$([\d,]+)\s+(?:budget|total budget)/i,
    ]);
    if (budget) {
      const amount = Number(budget.replace(/,/g, ''));
      if (amount > 0) {
        updates.budget = amount;
        notes.push(`Budget updated to $${amount.toLocaleString()}.`);
      }
    }

    const type = getMatch(text, [
      /(?:event type|type)\s+(?:is|to|as)\s+(.+)/i,
      /(?:make this|this is)\s+(?:a|an)\s+(.+?)\s+event/i,
    ]);
    if (type) {
      updates.type = type;
      notes.push(`Event type updated to ${type}.`);
    }

    const name = getMatch(text, [
      /(?:event name|name)\s+(?:is|to|as)\s+(.+)/i,
      /(?:rename)\s+(?:the\s+)?event\s+to\s+(.+)/i,
    ]);
    if (name) {
      updates.name = name;
      notes.push(`Event name updated to ${name}.`);
    }

    if (Object.keys(updates).length) updateEvent(updates);

    const note = getMatch(text, [
      /(?:note|remember)\s*:?\s+(.+)/i,
      /(?:add)\s+(?:this\s+)?(?:to\s+)?(?:notes?)\s*:?\s+(.+)/i,
    ]);
    if (note) {
      setEventNotes(prev => ({
        ...prev,
        [activeEvent.id]: `${prev[activeEvent.id] || ''}${prev[activeEvent.id] ? '\n' : ''}${note}`,
      }));
      notes.push('Added that to event notes.');
    }

    const addMatch = text.match(/(?:add|create|put)\s+(?:these\s+)?(?:tasks?|checklist items?)\s*:?\s+(.+)/i);
    if (addMatch?.[1]) {
      const tasks = splitTasks(addMatch[1]);
      if (tasks.length) {
        addTasks(tasks);
        notes.push(`Added ${tasks.length} checklist item${tasks.length === 1 ? '' : 's'}.`);
      }
    }

    const doneMatch = text.match(/(?:mark|set)\s+(.+?)\s+(?:as\s+)?(?:done|complete|completed)/i);
    if (doneMatch?.[1]) {
      const matched = completeMatchingTask(cleanValue(doneMatch[1]));
      notes.push(matched ? `Marked "${matched}" complete.` : 'I could not find a matching task to mark complete.');
    }

    const removeMatch = text.match(/(?:remove|delete)\s+(?:task\s+)?(.+)/i);
    if (removeMatch?.[1] && !lower.includes('event')) {
      const matched = removeMatchingTask(cleanValue(removeMatch[1]));
      notes.push(matched ? `Removed "${matched}" from the checklist.` : 'I could not find a matching task to remove.');
    }

    if (/suggest|what should|next steps|common tasks|plan/i.test(text)) {
      const added = addTasks(suggestedTasks);
      notes.push(`I added ${added.length} common next steps for this kind of event.`);
    }

    if (/summary|status|progress/i.test(text)) {
      const remaining = list.length - doneCount;
      notes.push(`${activeEvent.name} has ${list.length} checklist item${list.length === 1 ? '' : 's'}, with ${doneCount} complete and ${remaining} remaining.`);
    }

    if (!notes.length) {
      return 'I can help update details and checklist items. Try: "change the venue to The Loft", "add tasks: book florist, send invitations", or "mark invitations done".';
    }

    showToast('Planner updated');
    return notes.join(' ');
  }

  function sendMessage(nextText = input) {
    const text = nextText.trim();
    if (!text) return;
    setInput('');
    const response = buildResponse(text);
    setMessages(prev => [
      ...prev,
      { role: 'user', text },
      { role: 'agent', text: response },
    ]);
  }

  return (
    <div className="page-content planner-agent-page">
      <div className="planner-agent-hero">
        <div>
          <span className="tag">AI Planning Agent</span>
          <h2>Talk through the plan</h2>
          <p>Update event details, add checklist items, mark work complete, or ask for common next steps.</p>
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
          </div>

          <div className="planner-quick-actions">
            {[
              'Suggest next steps',
              'What is my progress?',
              'Add tasks: confirm catering, finalize timeline',
            ].map(action => (
              <button key={action} type="button" onClick={() => sendMessage(action)}>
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
              placeholder="Tell the agent what changed..."
            />
            <button type="submit" aria-label="Send message">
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
              Common Requests
            </div>
            <button onClick={() => sendMessage('Change the venue to The Garden Room')}>Change venue</button>
            <button onClick={() => sendMessage('Guest count to 85')}>Update guest count</button>
            <button onClick={() => sendMessage('Add tasks: send invitations, book photographer')}>Add checklist tasks</button>
            <button onClick={() => setPage?.('checklist')}>Open checklist</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
