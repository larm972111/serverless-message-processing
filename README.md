# Serverless Message Processing System

Sistema di elaborazione messaggi asincrono su AWS con architettura serverless ed event-driven.

## Architettura

```
API Gateway → Lambda (API Handler) → SQS FIFO → Lambda (Processor) → DynamoDB
                                          ↓
                                      Dead Letter Queue
```

## Componenti

- **API Gateway**: Endpoint REST per ricevere messaggi
- **Lambda API Handler**: Valida e invia messaggi a SQS
- **SQS FIFO**: Coda messaggi con garanzia di ordine
- **Lambda Processor**: Elabora messaggi e scrive su DynamoDB
- **DynamoDB**: Storage persistente con PAY_PER_REQUEST
- **Dead Letter Queue**: Cattura messaggi falliti dopo 3 tentativi
- **CloudWatch Logs**: Monitoring e troubleshooting

## Tecnologie

- AWS CDK (TypeScript)
- AWS Lambda (Node.js)
- API Gateway, SQS, DynamoDB
- Infrastructure as Code

## Setup

```bash
npm install
npm run build
npx cdk deploy
```

## Comandi utili

- `npm run build` - Compila TypeScript
- `npx cdk diff` - Mostra differenze con stack deployato
- `npx cdk synth` - Genera template CloudFormation
- `npx cdk destroy` - Rimuove tutte le risorse

## Configurazione

- **API Gateway**: Rate limit 10 req/sec, burst 5
- **SQS**: FIFO queue con content-based deduplication
- **DLQ**: maxReceiveCount = 3
- **DynamoDB**: Partition key `id`, billing PAY_PER_REQUEST

## Note

Progetto sviluppato per apprendere architetture serverless ed event-driven su AWS.
