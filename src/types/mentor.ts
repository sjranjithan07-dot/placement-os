/**
 * AI Placement Mentor and Copilot Domain Types
 */

export interface SuggestedAction {
  label: string;
  route: string;
}

export interface MentorChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestedAction?: SuggestedAction;
}

export interface MentorQuickAction {
  id: string;
  label: string;
  query: string;
  response: string;
  action: SuggestedAction;
}

export interface MentorConfig {
  greeting: string;
  persona: string;
  quickActions: MentorQuickAction[];
}
