import { NextRequest, NextResponse } from 'next/server';

const N8N_WEBHOOK_URL = 'https://n8n.lowcodedesigners.com/webhook/ed8b3506-0c9b-4097-9b6d-6c2aa61ebd6e/chat';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, sessionId } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    console.log('[Chat API] Sending message to n8n:', { message, sessionId });

    // Create an AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000); // 25 second timeout

    try {
      // Forward the message to n8n webhook
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatInput: message,
          sessionId: sessionId || 'default',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('[Chat API] n8n response status:', response.status);

      if (!response.ok) {
        throw new Error(`n8n webhook returned ${response.status}`);
      }

      // Get the response as text first to handle streaming JSONL format
      const responseText = await response.text();
      console.log('[Chat API] n8n response text (first 500 chars):', responseText.substring(0, 500));

      // Parse the streaming JSONL format (one JSON object per line)
      const lines = responseText.trim().split('\n');
      let fullMessage = '';

      for (const line of lines) {
        if (!line.trim()) continue;

        try {
          const jsonLine = JSON.parse(line);

          // Extract content from streaming items
          if (jsonLine.type === 'item' && jsonLine.content) {
            fullMessage += jsonLine.content;
          }
          // Handle non-streaming responses
          else if (jsonLine.output) {
            fullMessage = jsonLine.output;
            break;
          } else if (jsonLine.text) {
            fullMessage = jsonLine.text;
            break;
          } else if (jsonLine.message) {
            fullMessage = jsonLine.message;
            break;
          } else if (typeof jsonLine === 'string') {
            fullMessage = jsonLine;
            break;
          }
        } catch (parseError) {
          console.log('[Chat API] Failed to parse line:', line);
          // If line is not JSON, append it as-is
          fullMessage += line;
        }
      }

      // If we still don't have a message, try parsing as single JSON object
      if (!fullMessage) {
        try {
          const responseData = JSON.parse(responseText);
          if (typeof responseData === 'string') {
            fullMessage = responseData;
          } else if (responseData.output) {
            fullMessage = responseData.output;
          } else if (responseData.text) {
            fullMessage = responseData.text;
          } else if (responseData.message) {
            fullMessage = responseData.message;
          } else {
            fullMessage = JSON.stringify(responseData);
          }
        } catch {
          // Use response as-is
          fullMessage = responseText;
        }
      }

      console.log('[Chat API] Extracted message:', fullMessage.substring(0, 200));

      return NextResponse.json({
        message: fullMessage,
        timestamp: new Date().toISOString(),
      });
    } catch (fetchError: any) {
      clearTimeout(timeoutId);

      if (fetchError.name === 'AbortError') {
        console.error('[Chat API] Request timeout to n8n webhook');
        return NextResponse.json(
          {
            error: 'Request timeout',
            message: 'Sorry, the chat service is taking too long to respond. Please try again.',
          },
          { status: 504 }
        );
      }

      throw fetchError;
    }
  } catch (error) {
    console.error('[Chat API] Error:', error);
    return NextResponse.json(
      {
        error: 'Failed to process message',
        message: 'Sorry, I encountered an error. Please try again.',
      },
      { status: 500 }
    );
  }
}
