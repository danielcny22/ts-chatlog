import * as fs from 'fs';
import * as path from 'path';

/**
 * Type definition for a chat message
 */
export type ChatMessage = {
  id: number;
  user: string;
  text: string;
  timestamp: string;
};

/**
 * Loads chat messages from a JSON file
 * @param filePath - Path to the JSON file containing chat messages
 * @returns Array of chat messages
 * @throws Error if file doesn't exist, can't be read, or has invalid format
 */
export function loadChat(filePath: string): ChatMessage[] {
  try {
    // Read the file synchronously
    const fullPath = path.resolve(filePath);
    const fileContent = fs.readFileSync(fullPath, 'utf-8');
    
    // Parse the JSON
    let data: unknown;
    try {
      data = JSON.parse(fileContent);
    } catch (error) {
      throw new Error(`Invalid JSON in file "${filePath}": ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    // Validate that it's an array
    if (!Array.isArray(data)) {
      throw new Error(`Expected an array in "${filePath}", but got ${typeof data}`);
    }
    
    // Validate each message has the required shape
    const messages: ChatMessage[] = [];
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      
      // Check if it's an object
      if (typeof item !== 'object' || item === null) {
        throw new Error(`Message at index ${i} is not an object`);
      }
      
      // Check required fields
      if (typeof item.id !== 'number') {
        throw new Error(`Message at index ${i} is missing or has invalid "id" field (expected number)`);
      }
      if (typeof item.user !== 'string') {
        throw new Error(`Message at index ${i} is missing or has invalid "user" field (expected string)`);
      }
      if (typeof item.text !== 'string') {
        throw new Error(`Message at index ${i} is missing or has invalid "text" field (expected string)`);
      }
      if (typeof item.timestamp !== 'string') {
        throw new Error(`Message at index ${i} is missing or has invalid "timestamp" field (expected string)`);
      }
      
      // Add validated message to array
      messages.push({
        id: item.id,
        user: item.user,
        text: item.text,
        timestamp: item.timestamp,
      });
    }
    
    return messages;
  } catch (error) {
    // Handle file system errors
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new Error(`File not found: "${filePath}"`);
    }
    // Re-throw validation errors
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Unknown error loading chat file: ${error}`);
  }
}

/**
 * Groups messages by user name
 * @param messages - Array of chat messages
 * @returns Object with user names as keys and arrays of messages as values
 */
export function groupByUser(messages: ChatMessage[]): Record<string, ChatMessage[]> {
  const groups: Record<string, ChatMessage[]> = {};
  
  // Loop through each message
  for (const message of messages) {
    const user = message.user;
    
    // If this user doesn't have a group yet, create an empty array
    if (!groups[user]) {
      groups[user] = [];
    }
    
    // Add the message to this user's group
    groups[user].push(message);
  }
  
  return groups;
}

/**
 * Groups messages by date (YYYY-MM-DD format extracted from timestamp)
 * @param messages - Array of chat messages
 * @returns Object with dates as keys (YYYY-MM-DD) and arrays of messages as values
 */
export function groupByDate(messages: ChatMessage[]): Record<string, ChatMessage[]> {
  const groups: Record<string, ChatMessage[]> = {};
  
  // Loop through each message
  for (const message of messages) {
    // Extract date from timestamp (first 10 characters are YYYY-MM-DD)
    // Example: "2024-01-15T09:15:23-08:00" -> "2024-01-15"
    const date = message.timestamp.substring(0, 10);
    
    // Validate that we got a proper date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      // Skip messages with invalid date format
      continue;
    }
    
    // If this date doesn't have a group yet, create an empty array
    if (!groups[date]) {
      groups[date] = [];
    }
    
    // Add the message to this date's group
    groups[date].push(message);
  }
  
  return groups;
}

/**
 * Filters messages by user name (case-insensitive)
 * @param messages - Array of chat messages
 * @param user - User name to filter by
 * @returns Array of messages from the specified user
 */
export function filterByUser(messages: ChatMessage[], user: string): ChatMessage[] {
  // Convert search term to lowercase for case-insensitive matching
  const searchUser = user.toLowerCase();
  
  // Filter messages where user matches (case-insensitive)
  return messages.filter(message => message.user.toLowerCase() === searchUser);
}

/**
 * Searches for messages containing a keyword in text or user fields (case-insensitive)
 * @param messages - Array of chat messages
 * @param keyword - Keyword to search for
 * @returns Array of messages that contain the keyword
 */
export function search(messages: ChatMessage[], keyword: string): ChatMessage[] {
  // Convert keyword to lowercase for case-insensitive matching
  const searchKeyword = keyword.toLowerCase();
  
  // Filter messages where keyword appears in text or user
  return messages.filter(message => {
    const textMatch = message.text.toLowerCase().includes(searchKeyword);
    const userMatch = message.user.toLowerCase().includes(searchKeyword);
    return textMatch || userMatch;
  });
}

/**
 * Formats an array of messages for nice CLI output
 * @param messages - Array of chat messages to format
 * @returns Formatted string ready to print
 */
export function formatMessages(messages: ChatMessage[]): string {
  if (messages.length === 0) {
    return 'No messages found.';
  }
  
  // Format each message
  const formatted = messages.map(message => {
    // Format timestamp to be more readable (just the time part)
    // Example: "2024-01-15T09:15:23-08:00" -> "09:15"
    const timeMatch = message.timestamp.match(/T(\d{2}:\d{2})/);
    const time = timeMatch ? timeMatch[1] : message.timestamp;
    
    // Format: [09:15] alice: Hey everyone! How's it going?
    return `[${time}] ${message.user}: ${message.text}`;
  });
  
  return formatted.join('\n');
}

/**
 * Formats grouped messages with group headers
 * @param groups - Object with group names as keys and message arrays as values
 * @returns Formatted string with headers and messages
 */
export function formatGroups(groups: Record<string, ChatMessage[]>): string {
  // Get all group names and sort them
  const groupNames = Object.keys(groups).sort();
  
  if (groupNames.length === 0) {
    return 'No groups found.';
  }
  
  const sections: string[] = [];
  
  // Format each group
  for (const groupName of groupNames) {
    const messages = groups[groupName];
    
    // Add header with count
    sections.push(`\n=== ${groupName} (${messages.length} message${messages.length !== 1 ? 's' : ''}) ===`);
    
    // Add formatted messages for this group
    sections.push(formatMessages(messages));
  }
  
  return sections.join('\n');
}

