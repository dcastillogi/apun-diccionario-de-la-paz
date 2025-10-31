import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });

const MODEL_ID = process.env.BEDROCK_MODEL_ID;
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT;

export const handler = async (event) => {
  try {
    console.log('Received event:', JSON.stringify(event, null, 2));
    
    // Parse the message from the event body
    const body = JSON.parse(event.body);
    const message = body.message;
    
    if (!message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Message is required' }),
      };
    }
    
    // https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-anthropic-claude-messages-request-response.html
    const requestBody = {
      anthropic_version: "bedrock-2023-05-31",
      system: SYSTEM_PROMPT,
      max_tokens: 200,
      temperature: 1,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: message
            }
          ]
        }
      ]
    };
    
    const bodyBytes = new TextEncoder().encode(JSON.stringify(requestBody));
    
    const input = {
      body: bodyBytes,
      contentType: "application/json",
      accept: "application/json",
      modelId: MODEL_ID
    };
    
    const command = new InvokeModelCommand(input);
    
    const response = await client.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    const transformedMessage = responseBody.content[0].text;
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        original: message,
        transformed: transformedMessage
      }),
    };
    
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ 
        error: 'Internal server error',
        details: error.message 
      }),
    };
  }
};
