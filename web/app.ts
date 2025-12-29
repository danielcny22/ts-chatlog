/**
 * Chat Log Viewer - Web Application
 * Self-contained TypeScript for browser execution
 */

// Type definition for chat messages
type ChatMessage = {
  id: number;
  user: string;
  text: string;
  timestamp: string;
};

// Chat messages data (same as data/chat.json)
const messages: ChatMessage[] = [
  {
    id: 1,
    user: "alice",
    text: "Hey everyone! How's it going?",
    timestamp: "2024-01-15T09:15:23-08:00"
  },
  {
    id: 2,
    user: "bob",
    text: "Good morning! Just starting my day.",
    timestamp: "2024-01-15T09:18:45-08:00"
  },
  {
    id: 3,
    user: "charlie",
    text: "Morning! Coffee first, then I'll be productive.",
    timestamp: "2024-01-15T09:22:10-08:00"
  },
  {
    id: 4,
    user: "alice",
    text: "Same here. Can't function without caffeine.",
    timestamp: "2024-01-15T09:25:33-08:00"
  },
  {
    id: 5,
    user: "bob",
    text: "Did you see the meeting notes from yesterday?",
    timestamp: "2024-01-15T09:30:12-08:00"
  },
  {
    id: 6,
    user: "charlie",
    text: "Not yet, I'll check them after this coffee.",
    timestamp: "2024-01-15T09:32:55-08:00"
  },
  {
    id: 7,
    user: "alice",
    text: "I'll send you the link.",
    timestamp: "2024-01-15T09:35:07-08:00"
  },
  {
    id: 8,
    user: "bob",
    text: "Thanks!",
    timestamp: "2024-01-15T09:36:20-08:00"
  },
  {
    id: 9,
    user: "charlie",
    text: "Got it, thanks Alice.",
    timestamp: "2024-01-15T09:40:15-08:00"
  },
  {
    id: 10,
    user: "alice",
    text: "No problem. Let me know if you have questions.",
    timestamp: "2024-01-15T09:42:30-08:00"
  },
  {
    id: 11,
    user: "bob",
    text: "Quick question - when's the deadline?",
    timestamp: "2024-01-15T10:15:45-08:00"
  },
  {
    id: 12,
    user: "alice",
    text: "End of this week, Friday.",
    timestamp: "2024-01-15T10:18:22-08:00"
  },
  {
    id: 13,
    user: "charlie",
    text: "That's doable. I'll start on my part today.",
    timestamp: "2024-01-15T10:25:10-08:00"
  },
  {
    id: 14,
    user: "bob",
    text: "Sounds good. I'll work on mine too.",
    timestamp: "2024-01-15T10:28:33-08:00"
  },
  {
    id: 15,
    user: "alice",
    text: "Perfect! Let's sync up tomorrow.",
    timestamp: "2024-01-15T10:30:50-08:00"
  },
  {
    id: 16,
    user: "bob",
    text: "Hey, how's everyone doing today?",
    timestamp: "2024-01-16T08:45:12-08:00"
  },
  {
    id: 17,
    user: "charlie",
    text: "Doing well! Made good progress yesterday.",
    timestamp: "2024-01-16T08:50:25-08:00"
  },
  {
    id: 18,
    user: "alice",
    text: "Same here. Almost done with my section.",
    timestamp: "2024-01-16T09:05:40-08:00"
  },
  {
    id: 19,
    user: "bob",
    text: "Great! Should we schedule a quick review?",
    timestamp: "2024-01-16T09:12:15-08:00"
  },
  {
    id: 20,
    user: "charlie",
    text: "Yes, let's do it this afternoon if possible.",
    timestamp: "2024-01-16T09:18:30-08:00"
  }
];

/**
 * Get unique users from messages
 */
function getUniqueUsers(): string[] {
  const users = new Set<string>();
  for (const message of messages) {
    users.add(message.user);
  }
  return Array.from(users).sort();
}

/**
 * Extract date from timestamp (YYYY-MM-DD format)
 */
function extractDate(timestamp: string): string {
  return timestamp.substring(0, 10);
}

/**
 * Format time from timestamp (HH:MM format)
 */
function formatTime(timestamp: string): string {
  const match = timestamp.match(/T(\d{2}:\d{2})/);
  return match ? match[1] : timestamp;
}

/**
 * Filter messages by user (case-insensitive)
 */
function filterByUser(msgs: ChatMessage[], userName: string): ChatMessage[] {
  if (userName === "all") {
    return msgs;
  }
  const searchUser = userName.toLowerCase();
  return msgs.filter(msg => msg.user.toLowerCase() === searchUser);
}

/**
 * Search messages by keyword (case-insensitive, searches text and user)
 */
function searchMessages(msgs: ChatMessage[], keyword: string): ChatMessage[] {
  if (!keyword || keyword.trim() === "") {
    return msgs;
  }
  const searchKeyword = keyword.toLowerCase();
  return msgs.filter(msg => {
    const textMatch = msg.text.toLowerCase().includes(searchKeyword);
    const userMatch = msg.user.toLowerCase().includes(searchKeyword);
    return textMatch || userMatch;
  });
}

/**
 * Group messages by user
 */
function groupByUser(msgs: ChatMessage[]): Record<string, ChatMessage[]> {
  const groups: Record<string, ChatMessage[]> = {};
  for (const msg of msgs) {
    if (!groups[msg.user]) {
      groups[msg.user] = [];
    }
    groups[msg.user].push(msg);
  }
  return groups;
}

/**
 * Group messages by date
 */
function groupByDate(msgs: ChatMessage[]): Record<string, ChatMessage[]> {
  const groups: Record<string, ChatMessage[]> = {};
  for (const msg of msgs) {
    const date = extractDate(msg.timestamp);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(msg);
  }
  return groups;
}

/**
 * Render a single message row
 */
function renderMessage(message: ChatMessage): string {
  const time = formatTime(message.timestamp);
  return `
    <div class="message-row">
      <span class="time">[${time}]</span>
      <span class="user">${escapeHtml(message.user)}:</span>
      <span class="text">${escapeHtml(message.text)}</span>
    </div>
  `;
}

/**
 * Render grouped messages
 */
function renderGroups(groups: Record<string, ChatMessage[]>): string {
  const groupNames = Object.keys(groups).sort();
  
  if (groupNames.length === 0) {
    return '<div class="empty-state">No messages found.</div>';
  }
  
  let html = "";
  for (const groupName of groupNames) {
    const groupMessages = groups[groupName];
    html += `<div class="group-header">${escapeHtml(groupName)} (${groupMessages.length} message${groupMessages.length !== 1 ? 's' : ''})</div>`;
    for (const message of groupMessages) {
      html += renderMessage(message);
    }
  }
  return html;
}

/**
 * Render messages without grouping
 */
function renderMessages(msgs: ChatMessage[]): string {
  if (msgs.length === 0) {
    return '<div class="empty-state">No messages found.</div>';
  }
  
  let html = "";
  for (const message of msgs) {
    html += renderMessage(message);
  }
  return html;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Update the results display based on current filters
 */
function updateResults(): void {
  const groupSelect = document.getElementById('groupSelect') as HTMLSelectElement;
  const searchInput = document.getElementById('searchInput') as HTMLInputElement;
  const userFilterSelect = document.getElementById('userFilterSelect') as HTMLSelectElement;
  const resultsDiv = document.getElementById('results');
  
  if (!groupSelect || !searchInput || !userFilterSelect || !resultsDiv) {
    throw new Error('Required DOM elements are missing');
  }
  
  // Get filter values
  const groupBy = groupSelect.value;
  const searchKeyword = searchInput.value.trim();
  const selectedUser = userFilterSelect.value;
  
  // Apply filters
  let filteredMessages = messages;
  filteredMessages = filterByUser(filteredMessages, selectedUser);
  filteredMessages = searchMessages(filteredMessages, searchKeyword);
  
  // Render based on grouping
  if (groupBy === "user") {
    const groups = groupByUser(filteredMessages);
    resultsDiv.innerHTML = renderGroups(groups);
  } else if (groupBy === "date") {
    const groups = groupByDate(filteredMessages);
    resultsDiv.innerHTML = renderGroups(groups);
  } else {
    // No grouping
    resultsDiv.innerHTML = renderMessages(filteredMessages);
  }
}

/**
 * Reset all filters to default values
 */
function resetFilters(): void {
  const groupSelect = document.getElementById('groupSelect') as HTMLSelectElement;
  const searchInput = document.getElementById('searchInput') as HTMLInputElement;
  const userFilterSelect = document.getElementById('userFilterSelect') as HTMLSelectElement;
  
  if (!groupSelect || !searchInput || !userFilterSelect) {
    throw new Error('Required DOM elements are missing');
  }
  
  groupSelect.value = "none";
  searchInput.value = "";
  userFilterSelect.value = "all";
  updateResults();
}

/**
 * Populate user filter dropdown
 */
function populateUserFilter(): void {
  const userFilterSelect = document.getElementById('userFilterSelect') as HTMLSelectElement;
  
  if (!userFilterSelect) {
    throw new Error('userFilterSelect element is missing');
  }
  
  // Clear existing options except "All"
  userFilterSelect.innerHTML = '<option value="all">All</option>';
  
  // Add user options
  const users = getUniqueUsers();
  for (const user of users) {
    const option = document.createElement('option');
    option.value = user;
    option.textContent = user;
    userFilterSelect.appendChild(option);
  }
}

/**
 * Initialize the application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  // Verify required elements exist
  const requiredElements = [
    'groupSelect',
    'searchInput',
    'userFilterSelect',
    'resetBtn',
    'results'
  ];
  
  for (const id of requiredElements) {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Required element with id "${id}" is missing`);
    }
  }
  
  // Populate user filter dropdown
  populateUserFilter();
  
  // Set up event listeners
  const groupSelect = document.getElementById('groupSelect') as HTMLSelectElement;
  const searchInput = document.getElementById('searchInput') as HTMLInputElement;
  const userFilterSelect = document.getElementById('userFilterSelect') as HTMLSelectElement;
  const resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
  
  groupSelect.addEventListener('change', updateResults);
  searchInput.addEventListener('input', updateResults);
  userFilterSelect.addEventListener('change', updateResults);
  resetBtn.addEventListener('click', resetFilters);
  
  // Initial render
  updateResults();
});

