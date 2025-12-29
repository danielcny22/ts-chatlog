import * as readline from 'readline';
import { loadChat, groupByUser, groupByDate, filterByUser, search, formatMessages, formatGroups } from './chat.js';
import type { ChatMessage } from './chat.js';

// Path to the chat data file
const CHAT_FILE = 'data/chat.json';

// Store loaded messages
let messages: ChatMessage[] = [];

/**
 * Load messages from the chat file
 */
function loadMessages(): void {
  try {
    messages = loadChat(CHAT_FILE);
    console.log(`✓ Loaded ${messages.length} messages from ${CHAT_FILE}`);
  } catch (error) {
    console.error(`✗ Error loading messages: ${error instanceof Error ? error.message : 'Unknown error'}`);
    messages = [];
  }
}

/**
 * Display help information
 */
function showHelp(): void {
  console.log(`
Available commands:
  help              - Show this help message
  list              - Show all messages (newest last)
  group user        - Group messages by user and display
  group date        - Group messages by date and display
  filter user <name> - Show only messages from specified user
  search <keyword>  - Search for messages containing keyword
  reload            - Reload messages from ${CHAT_FILE}
  q / quit          - Exit the program
`);
}

/**
 * Show all messages (newest last)
 */
function showList(): void {
  if (messages.length === 0) {
    console.log('No messages loaded.');
    return;
  }
  
  // Messages are already in order (oldest to newest), so we reverse for newest-last
  const reversed = [...messages].reverse();
  console.log(formatMessages(reversed));
}

/**
 * Group messages by user and display
 */
function showGroupByUser(): void {
  if (messages.length === 0) {
    console.log('No messages loaded.');
    return;
  }
  
  const groups = groupByUser(messages);
  console.log(formatGroups(groups));
}

/**
 * Group messages by date and display
 */
function showGroupByDate(): void {
  if (messages.length === 0) {
    console.log('No messages loaded.');
    return;
  }
  
  const groups = groupByDate(messages);
  console.log(formatGroups(groups));
}

/**
 * Filter messages by user
 */
function showFilterByUser(userName: string): void {
  if (messages.length === 0) {
    console.log('No messages loaded.');
    return;
  }
  
  if (!userName || userName.trim() === '') {
    console.log('Error: Please provide a user name.');
    console.log('Usage: filter user <name>');
    return;
  }
  
  const filtered = filterByUser(messages, userName.trim());
  
  if (filtered.length === 0) {
    console.log(`No messages found for user "${userName}".`);
  } else {
    console.log(`Found ${filtered.length} message${filtered.length !== 1 ? 's' : ''} from "${userName}":\n`);
    console.log(formatMessages(filtered));
  }
}

/**
 * Search messages by keyword
 */
function showSearch(keyword: string): void {
  if (messages.length === 0) {
    console.log('No messages loaded.');
    return;
  }
  
  if (!keyword || keyword.trim() === '') {
    console.log('Error: Please provide a search keyword.');
    console.log('Usage: search <keyword>');
    return;
  }
  
  const results = search(messages, keyword.trim());
  
  if (results.length === 0) {
    console.log(`No messages found containing "${keyword}".`);
  } else {
    console.log(`Found ${results.length} message${results.length !== 1 ? 's' : ''} containing "${keyword}":\n`);
    console.log(formatMessages(results));
  }
}

/**
 * Process a command entered by the user
 */
function processCommand(input: string): void {
  // Trim whitespace and split into parts
  const parts = input.trim().split(/\s+/);
  const command = parts[0]?.toLowerCase();
  
  // Handle empty input
  if (!command || command === '') {
    return;
  }
  
  // Process commands
  switch (command) {
    case 'help':
      showHelp();
      break;
      
    case 'list':
      showList();
      break;
      
    case 'group':
      // Check for subcommand
      if (parts.length < 2) {
        console.log('Error: "group" requires a subcommand (user or date).');
        console.log('Usage: group user  or  group date');
        break;
      }
      
      const subcommand = parts[1]?.toLowerCase();
      if (!subcommand) {
        console.log('Error: "group" requires a subcommand (user or date).');
        console.log('Usage: group user  or  group date');
        break;
      }
      if (subcommand === 'user') {
        showGroupByUser();
      } else if (subcommand === 'date') {
        showGroupByDate();
      } else {
        console.log(`Error: Unknown group subcommand "${subcommand}".`);
        console.log('Usage: group user  or  group date');
      }
      break;
      
    case 'filter':
      // Check for subcommand and argument
      if (parts.length < 2) {
        console.log('Error: "filter" requires a subcommand.');
        console.log('Usage: filter user <name>');
        break;
      }
      
      const filterSubcommand = parts[1]?.toLowerCase();
      if (!filterSubcommand || filterSubcommand !== 'user') {
        console.log(`Error: Unknown filter subcommand "${parts[1] ?? ''}".`);
        console.log('Usage: filter user <name>');
        break;
      }
      
      if (parts.length < 3) {
        console.log('Error: "filter user" requires a user name.');
        console.log('Usage: filter user <name>');
        break;
      }
      
      // Join all parts after "filter user" in case name has spaces
      const userName = parts.slice(2).join(' ');
      showFilterByUser(userName);
      break;
      
    case 'search':
      if (parts.length < 2) {
        console.log('Error: "search" requires a keyword.');
        console.log('Usage: search <keyword>');
        break;
      }
      
      // Join all parts after "search" in case keyword has spaces
      const keyword = parts.slice(1).join(' ');
      showSearch(keyword);
      break;
      
    case 'reload':
      loadMessages();
      break;
      
    case 'q':
    case 'quit':
      console.log('Goodbye!');
      rl.close();
      break;
      
    default:
      console.log(`Error: Unknown command "${command}".`);
      console.log('Type "help" to see available commands.');
      break;
  }
}

/**
 * Create readline interface for user input
 */
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'chatlog> ',
});

/**
 * Main function - start the CLI
 */
function main(): void {
  console.log('Welcome to ChatLog CLI!');
  console.log('Type "help" for available commands.\n');
  
  // Load messages on startup
  loadMessages();
  
  // Show prompt
  rl.prompt();
  
  // Handle user input
  rl.on('line', (input: string) => {
    processCommand(input);
    rl.prompt();
  });
  
  // Handle exit (Ctrl+C)
  rl.on('close', () => {
    process.exit(0);
  });
}

// Start the CLI
main();

