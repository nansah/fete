(function () {
  var eventKey = 'fete_events';
  var activeKey = 'fete_activeEvent';
  var checklistKey = 'fete_checklists';
  var notesKey = 'fete_notes';

  function read(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function clean(value) {
    return String(value || '').replace(/[.!?]+$/g, '').replace(/^["']|["']$/g, '').trim();
  }

  function getActiveEvent() {
    var events = read(eventKey, []);
    var activeId = read(activeKey, events[0] && events[0].id);
    return events.find(function (event) { return event.id === activeId; }) || events[0] || null;
  }

  function getChecklist(eventId) {
    var lists = read(checklistKey, {});
    return lists[eventId] || [];
  }

  function saveEvent(patch) {
    var event = getActiveEvent();
    if (!event) return;
    var events = read(eventKey, []);
    write(eventKey, events.map(function (item) {
      return item.id === event.id ? Object.assign({}, item, patch) : item;
    }));
  }

  function inferPhase(text) {
    var lower = text.toLowerCase();
    if (/venue|budget|vision|guest list|planner|date/.test(lower)) return '12-9 Months Before';
    if (/vendor|photo|video|cater|flor|music|dj|invitation|save/.test(lower)) return '8-6 Months Before';
    if (/menu|rental|decor|attire|transport|hotel|registry/.test(lower)) return '5-3 Months Before';
    if (/seating|timeline|rsvp|final count|license|fitting/.test(lower)) return '2-1 Months Before';
    if (/confirm|pickup|payment|pack|rehears|day-of|final/.test(lower)) return 'Final Month';
    return 'General Planning';
  }

  function splitTasks(raw) {
    return raw.split(/\n|;|,(?=\s)|\s+\+\s+/).map(function (task) {
      return clean(task.replace(/^(and|also)\s+/i, ''));
    }).filter(Boolean);
  }

  function addTasks(tasks) {
    var event = getActiveEvent();
    if (!event) return 0;
    var lists = read(checklistKey, {});
    var now = Date.now();
    var newTasks = tasks.map(function (task, index) {
      return {
        id: 'agent_build_' + now + '_' + index,
        text: task,
        phase: inferPhase(task),
        done: false
      };
    });
    lists[event.id] = (lists[event.id] || []).concat(newTasks);
    write(checklistKey, lists);
    return newTasks.length;
  }

  function markDone(query) {
    var event = getActiveEvent();
    if (!event) return '';
    var lists = read(checklistKey, {});
    var match = '';
    lists[event.id] = (lists[event.id] || []).map(function (task) {
      if (!match && task.text.toLowerCase().includes(query.toLowerCase())) {
        match = task.text;
        return Object.assign({}, task, { done: true });
      }
      return task;
    });
    write(checklistKey, lists);
    return match;
  }

  function removeTask(query) {
    var event = getActiveEvent();
    if (!event) return '';
    var lists = read(checklistKey, {});
    var match = '';
    lists[event.id] = (lists[event.id] || []).filter(function (task) {
      var isMatch = !match && task.text.toLowerCase().includes(query.toLowerCase());
      if (isMatch) match = task.text;
      return !isMatch;
    });
    write(checklistKey, lists);
    return match;
  }

  function findValue(text, patterns) {
    for (var i = 0; i < patterns.length; i += 1) {
      var match = text.match(patterns[i]);
      if (match && match[1]) return clean(match[1]);
    }
    return '';
  }

  function formatDate(value) {
    var trimmed = clean(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    var parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.getFullYear() + '-' + String(parsed.getMonth() + 1).padStart(2, '0') + '-' + String(parsed.getDate()).padStart(2, '0');
  }

  function commonTasks(type) {
    var lower = String(type || '').toLowerCase();
    if (lower.includes('wedding')) {
      return ['Confirm ceremony and reception timeline', 'Book photographer and videographer', 'Finalize guest list and addresses', 'Schedule menu tasting', 'Create seating chart draft'];
    }
    if (lower.includes('birthday')) {
      return ['Choose party theme', 'Book venue or confirm home setup', 'Order cake and desserts', 'Send invitations', 'Plan music and activities'];
    }
    if (lower.includes('corporate')) {
      return ['Confirm event goals and run of show', 'Book venue and A/V support', 'Create attendee registration list', 'Confirm catering', 'Prepare speaker materials'];
    }
    return ['Confirm event date, venue, and guest count', 'Build vendor shortlist', 'Send invitations or save-the-dates', 'Create day-of timeline', 'Review budget priorities'];
  }

  function answer(text) {
    var event = getActiveEvent();
    if (!event) return 'Create an event first, then I can update it.';
    var lower = text.toLowerCase();
    var patch = {};
    var replies = [];

    var venue = findValue(text, [/(?:venue|location)\s+(?:is|to|at|as)\s+(.+)/i, /(?:move|change)\s+(?:the\s+)?(?:venue|location)\s+to\s+(.+)/i]);
    if (venue) {
      patch.venue = venue;
      replies.push('Venue set to ' + venue + '.');
    }

    var dateText = findValue(text, [/(?:date|event date)\s+(?:is|to|for|on)\s+([A-Za-z0-9,\s/-]+)/i, /(?:move|change|reschedule)\s+(?:the\s+)?(?:date|event)\s+to\s+([A-Za-z0-9,\s/-]+)/i]);
    if (dateText) {
      var date = formatDate(dateText);
      if (date) {
        patch.date = date;
        replies.push('Date updated to ' + date + '.');
      }
    }

    var guests = findValue(text, [/(?:guest count|guests|people|attendees)\s+(?:is|to|at|around)?\s*(\d+)/i, /(\d+)\s+(?:guests|people|attendees)/i]);
    if (guests) {
      patch.guestCount = Number(guests);
      replies.push('Guest count updated to ' + guests + '.');
    }

    var budget = findValue(text, [/(?:budget)\s+(?:is|to|at|around)?\s*\$?([\d,]+)/i, /\$([\d,]+)\s+(?:budget|total budget)/i]);
    if (budget) {
      patch.budget = Number(budget.replace(/,/g, ''));
      replies.push('Budget updated to $' + patch.budget.toLocaleString() + '.');
    }

    var name = findValue(text, [/(?:event name|name)\s+(?:is|to|as)\s+(.+)/i, /(?:rename)\s+(?:the\s+)?event\s+to\s+(.+)/i]);
    if (name) {
      patch.name = name;
      replies.push('Event name updated to ' + name + '.');
    }

    if (Object.keys(patch).length) saveEvent(patch);

    var addMatch = text.match(/(?:add|create|put)\s+(?:these\s+)?(?:tasks?|checklist items?)\s*:?\s+(.+)/i);
    if (addMatch && addMatch[1]) {
      var count = addTasks(splitTasks(addMatch[1]));
      if (count) replies.push('Added ' + count + ' checklist item' + (count === 1 ? '' : 's') + '.');
    }

    var doneMatch = text.match(/(?:mark|set)\s+(.+?)\s+(?:as\s+)?(?:done|complete|completed)/i);
    if (doneMatch && doneMatch[1]) {
      var done = markDone(clean(doneMatch[1]));
      replies.push(done ? 'Marked "' + done + '" complete.' : 'I could not find a matching task to mark complete.');
    }

    var removeMatch = text.match(/(?:remove|delete)\s+(?:task\s+)?(.+)/i);
    if (removeMatch && removeMatch[1] && !lower.includes('event')) {
      var removed = removeTask(clean(removeMatch[1]));
      replies.push(removed ? 'Removed "' + removed + '".' : 'I could not find a matching task to remove.');
    }

    var note = findValue(text, [/(?:note|remember)\s*:?\s+(.+)/i, /(?:add)\s+(?:this\s+)?(?:to\s+)?(?:notes?)\s*:?\s+(.+)/i]);
    if (note) {
      var notes = read(notesKey, {});
      notes[event.id] = (notes[event.id] || '') + (notes[event.id] ? '\n' : '') + note;
      write(notesKey, notes);
      replies.push('Added that to event notes.');
    }

    if (/suggest|what should|next steps|common tasks|plan/i.test(text)) {
      var suggested = commonTasks(event.type);
      addTasks(suggested);
      replies.push('Added ' + suggested.length + ' common next steps for this event.');
    }

    if (/summary|status|progress/i.test(text)) {
      var list = getChecklist(event.id);
      var doneCount = list.filter(function (task) { return task.done; }).length;
      replies.push(event.name + ' has ' + list.length + ' checklist items, with ' + doneCount + ' complete.');
    }

    return replies.length ? replies.join(' ') + ' Refresh the app to see saved changes in the main pages.' : 'Try: "change venue to The Loft", "add tasks: book florist, send invitations", or "mark invitations done".';
  }

  function renderSummary() {
    var event = getActiveEvent();
    var summary = document.querySelector('.fete-agent-summary');
    if (!event || !summary) return;
    var list = getChecklist(event.id);
    var done = list.filter(function (task) { return task.done; }).length;
    summary.innerHTML =
      '<div>Event<strong>' + (event.name || 'Untitled') + '</strong></div>' +
      '<div>Checklist<strong>' + done + '/' + list.length + ' done</strong></div>' +
      '<div>Venue<strong>' + (event.venue || 'Not set') + '</strong></div>' +
      '<div>Guests<strong>' + (event.guestCount || 0) + '</strong></div>';
  }

  function addMessage(role, text) {
    var messages = document.querySelector('.fete-agent-messages');
    var bubble = document.createElement('div');
    bubble.className = 'fete-agent-msg ' + role;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }

  function send(text) {
    var value = clean(text);
    if (!value) return;
    addMessage('user', value);
    addMessage('agent', answer(value));
    renderSummary();
  }

  function mount() {
    if (document.getElementById('fete-agent-launcher')) return;

    var launcher = document.createElement('button');
    launcher.id = 'fete-agent-launcher';
    launcher.type = 'button';
    launcher.innerHTML = '✦ AI Planner';

    var panel = document.createElement('section');
    panel.id = 'fete-agent-panel';
    panel.innerHTML =
      '<div class="fete-agent-head"><div><h3>AI Planner</h3><p>Talk through updates and checklist tasks.</p></div><button class="fete-agent-close" type="button">×</button></div>' +
      '<div class="fete-agent-summary"></div>' +
      '<div class="fete-agent-messages"><div class="fete-agent-msg agent">Tell me what changed. I can update venue, date, guest count, budget, notes, and checklist tasks.</div></div>' +
      '<div class="fete-agent-quick"><button type="button">Suggest next steps</button><button type="button">What is my progress?</button><button type="button">Add tasks: confirm catering, finalize timeline</button></div>' +
      '<form class="fete-agent-form"><input placeholder="Tell the planner what changed..." /><button type="submit">➜</button></form>';

    document.body.appendChild(launcher);
    document.body.appendChild(panel);
    renderSummary();

    launcher.addEventListener('click', function () {
      panel.classList.toggle('open');
      renderSummary();
    });
    panel.querySelector('.fete-agent-close').addEventListener('click', function () {
      panel.classList.remove('open');
    });
    panel.querySelectorAll('.fete-agent-quick button').forEach(function (button) {
      button.addEventListener('click', function () { send(button.textContent); });
    });
    panel.querySelector('.fete-agent-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var input = panel.querySelector('input');
      send(input.value);
      input.value = '';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
}());
