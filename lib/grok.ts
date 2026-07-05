export interface GroqMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GroqResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function callGroq(
  messages: GroqMessage[],
  options?: {
    temperature?: number;
    max_tokens?: number;
    json?: boolean;
  }
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY environment variable is not set. Please add it to your .env.local file."
    );
  }

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.max_tokens ?? 4096,
        ...(options?.json ? { response_format: { type: "json_object" } } : {}),
      }),
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    let errorMessage = `Groq API error: ${response.status} ${response.statusText}`;
    try {
      const errorJson = JSON.parse(errorBody);
      errorMessage = errorJson.error?.message ?? errorMessage;
    } catch {}
    throw new Error(errorMessage);
  }

  const data: GroqResponse = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error("No response received from Groq API.");
  }

  return data.choices[0].message.content;
}
