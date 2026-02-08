/**
 * API Client for n8n Fitness Coach Webhook
 */

export interface ChatMessage {
  message: string;
  sessionId: string;
}

export interface ChatResponse {
  response: string;
  sessionId: string;
  timestamp: string;
}

export interface ChatError {
  error: string;
  code?: string;
}

/**
 * Send a message to the fitness coach AI
 */
export async function sendMessage(message: string, sessionId: string): Promise<ChatResponse> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, sessionId }),
    });

    if (!response.ok) {
      const error: ChatError = await response.json();
      throw new Error(error.error || `HTTP error ${response.status}`);
    }

    const data: ChatResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}
