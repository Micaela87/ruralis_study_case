import {
  BillingMode,
  CreateTableCommand
} from "@aws-sdk/client-dynamodb";

import { client } from "../dynamoDb/dynamoDb.js";

export class UserModel {

    async createUsersTable() {
       
        const createTableCommand = new CreateTableCommand({
            TableName: 'Users',
            // This example performs a large write to the database.
            // Set the billing mode to PAY_PER_REQUEST to
            // avoid throttling the large write.
            BillingMode: BillingMode.PAY_PER_REQUEST,
            // Define the attributes that are necessary for the key schema.
            AttributeDefinitions: [
                { 
                    AttributeName: "email",
                    AttributeType: "S"
                },
            ],
            // The KeySchema defines the primary key. The primary key can be
            // a partition key, or a combination of a partition key and a sort key.
            // Key schema design is important. For more info, see
            // https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html
            KeySchema: [
            // The way your data is accessed determines how you structure your keys.
            // The movies table will be queried for movies by year. It makes sense
            // to make year our partition (HASH) key.
                { AttributeName: "email", KeyType: "HASH" },
            ],
        });

        await client.send(createTableCommand);
    }
}