import * as cdk from 'aws-cdk-lib/core';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as apigateway from 'aws-cdk-lib/aws-apigateway'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import { Construct } from 'constructs';

export class LarmiFirstAppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const table = new dynamodb.Table(this, 'SqsMessageTable', {
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });
    
    const dlq = new sqs.Queue(this, 'MessagesDeadLetterQueue', {
      fifo: true,
      contentBasedDeduplication: true,
    });

    const queue = new sqs.Queue(this, 'MessagesQueue', {
      contentBasedDeduplication: true,
      fifo: true,
      deadLetterQueue: {
        queue: dlq,
        maxReceiveCount: 3
      }
    });

    const sqsProcessorLogGroup = new logs.LogGroup(this, 'SqsProcessorLogGroup', {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const apiHandlerLogGroup = new logs.LogGroup(this, 'ApiHandlerLogGroup', {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });


    const sqsProcessorFunction = new NodejsFunction(this, 'sqsProcessorFunction', {
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: 'lambda/sqs-processor.ts', 
      logGroup: sqsProcessorLogGroup,
      environment: {
        TABLE_NAME: table.tableName
      },
      bundling: {
        forceDockerBundling: false
      }
     });

     const ApiHandlerFunction = new NodejsFunction(this, 'ApiHandlerFunction',{
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: 'lambda/api-handler.ts',
      logGroup: apiHandlerLogGroup,
      environment: {
        QUEUE_URL: queue.queueUrl
      },
      bundling: {
        forceDockerBundling: false
      }
     })

     const api = new apigateway.RestApi(this, 'LarmiApi', {
      restApiName: 'Chiamata Post',
      deployOptions:{
        throttlingBurstLimit: 5,
        throttlingRateLimit: 10,
      },
     });

     const messages = api.root.addResource('messages');
     const lambdaIntegration = new apigateway.LambdaIntegration(ApiHandlerFunction);
     messages.addMethod('POST', lambdaIntegration);

     table.grantWriteData(sqsProcessorFunction)
     queue.grantSendMessages(ApiHandlerFunction)
     sqsProcessorFunction.addEventSource(new SqsEventSource(queue))

    }
  }


/*TO DO:

-Dove cercare gli import
Documentazione AWS SDK v3: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/

Oppure cerca su Google: "aws sdk v3 sqs typescript" e trovi esempi

-ES5 vs ES6+
Usa ES6+ (import) perché:

Stai già usando TypeScript

È lo standard moderno

Il tuo handler.ts usa già import

Quindi: import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

-Environment variable
Quasi giusto! Ma serve l'URL della coda, non il nome:

environment: {
  QUEUE_URL: queue.queueUrl  // Non queueName!
}

Copy
typescript
Perché? SQS ha bisogno dell'URL completo per inviare messaggi, non solo il nome.
*/
