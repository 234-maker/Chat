import { google } from '@ai-sdk/google';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  UIMessage,
} from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const result = streamText({
      model: google('gemini-3.6-flash'),
      system: 'You are a helpful assistant. Keep responses concise and formatted clearly.',
      messages: await convertToModelMessages(messages),
      onError: (event) => {
        // Log the real provider error server-side for debugging
        console.error('StreamText error:', event.error);
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to connect to AI provider.';
    console.error('AI API Error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
