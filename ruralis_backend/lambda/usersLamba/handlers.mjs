import { BatchGetCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { UserModel } from "../../models/UserModel.js";
import { docClient } from "../../dynamoDb/dynamoDb.js";

export const getUsers = async (emails) => {

    try {

        const getUsers = new BatchGetCommand({
        // Each key in this object is the name of a table. This example refers
        // to a Books table.
            RequestItems: {
                Users: {
                // Each entry in Keys is an object that specifies a primary key.
                Keys: emails
                },
            }
        });
    
        return await docClient.send(getUsers);

    } catch (error) {
        
        return {
            statusCode: 500,
            body: JSON.stringify({ message: error.message })
        }
        
    }
}

export const createUsersTable = async () => {

    try {
    
    const model = new UserModel();
    await model.createUsersTable();

    return {
        statusCode: 200,
        body: JSON.stringify({ message: "Users table successfully created" })
    }

    } catch (error) {
        
        return {
            statusCode: 500,
            body: JSON.stringify({ message: error.message })
        }

    }
}

export const seedUsersTable = async () => {

    try {
      
        // This is just an example
        // The real seeder is in seedUsersScript.js
        const users = [
            {
              "TableName": "Users",
              "Item": {
                "id": 901,
                "email": "Ewald_Fisher@hotmail.com",
                "first_name": "Rae",
                "last_name": "Herman"
              }
            }
        ];

        let chunks = [];
        let getResponse = null;

        for (let i = 0; i < users.length; i++) {

            if (i % 25 === 0) {
                
                chunks = users.slice(i, i + 25);
                
                const params = {
                    RequestItems: {
                        'Users': chunks.map(item => ({
                            PutRequest: {
                                Item: item.Item
                            }
                        }))
                    }
                };

                const seedBookings = new BatchWriteCommand(params);

                getResponse = await docClient.send(seedBookings);

                chunks = [];
            }
        }

        const response = {
            statusCode: 200,
            body: JSON.stringify(getResponse),
        };
        
        return response;

    } catch (error) {

        return {
            statusCode: 500,
            body: JSON.stringify({ message: error.message })
        }

    }
}