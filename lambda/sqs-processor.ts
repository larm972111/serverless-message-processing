import { SQSHandler} from 'aws-lambda';
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const ddbClient = new DynamoDBClient({})

export const handler: SQSHandler = async (event) => { 

    for(const message of event.Records){
        const messaggio = (JSON.parse(message.body))

        const comando = new PutItemCommand({
            TableName: process.env.TABLE_NAME,
            Item: {
                   id:{S: messaggio.id},
                   testo:{S : messaggio.testo}
                  }
        })
        await ddbClient.send(comando)
    }

}



/* 
stampando l'oggetto event: console.log(event) è uscito fuori dal log su coludwatch:
Records: [
{
messageId: '16aa4581-28ee-44b0-abb2-6b676e225de0',
receiptHandle: 'AQEBBGlJ+FWOFKKzxEUWD8bxK6xpwOv4XvsU7CiQ1ZSNBhOXi273tTQoiuHpsOBoH4c5rRq+a0pyWSgmUm/p7Ke0ocXXTh0JSNpR/5+wSIxIjcYRdFw77X/O8GC6xVFJ5GvVwrKqslM2HMHngmsNJpZuN/OBmMR1FzSu1qUOa+xMjz0IM+rzsev02PXfUphEkHsZMGAYNGzwcAkYcedLOqZmgylVH4ADwr7wJ7obeRpebdxmZALD9g6Es6ValQCSw5FSBUfTdDeAzIuuNp4VQrmwkPktzTgP1B2Ictxi/Bvog2zTilM/tCcmVbci9qFByCQlEm8L9oqe8vySfoXSygEBtw==',
body: '{"id": 1, "testo": "ciao sono io"}',
attributes: [Object],
messageAttributes: {},
md5OfBody: 'f6aa185cb54933679933306d2d9d076d',
eventSource: 'aws:sqs',
eventSourceARN: 'arn:aws:sqs:eu-central-1:203918856461:LarmiFirstAppStack-MessagesQueue7B96FA1A-eQwBbY4Da82U.fifo',
awsRegion: 'eu-central-1'
}
]


quindi essendo Records un array si puo scorrere con un ciclo for

    for(const message of event.Records){
        console.log(message.body)
    }
        
    
ora pero come si puo notare il valore di body è una stringa, non un oggetto. Se provassi a inviare il body così
com'è a DynamoDB, lui lo scriverebbe come un unico blocco di testo (stringa), e non come due diversi valori accessibili. perciò bisogna convertirlo in json con
JSON.parse(message.body)
*/