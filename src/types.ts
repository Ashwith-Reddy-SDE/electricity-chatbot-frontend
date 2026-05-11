export interface AccountInfo {
  user_id: string;
  account_number: string;
  customer_name: string;
  email: string;
  phone: string;
  summary?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  pending?: boolean;
  toolName?: string;
}
