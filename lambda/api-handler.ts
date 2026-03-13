import {APIGatewayProxyHandler } from 'aws-lambda';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const sqsClient = new SQSClient({});

export const handler: APIGatewayProxyHandler = async (event) => {
  
  if (!event.body) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Body mancante' })
    };
  }
  const body = event.body
  
  const command = new SendMessageCommand({
    QueueUrl: process.env.QUEUE_URL,
    MessageBody: body,
    MessageGroupId: "default"
  });

  await sqsClient.send(command);
  
  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Messaggio inviato a SQS' })
  };
};