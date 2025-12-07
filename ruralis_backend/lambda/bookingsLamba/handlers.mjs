import {
  ExecuteStatementCommand,
  BatchWriteCommand,
  ScanCommand
} from "@aws-sdk/lib-dynamodb";
import { faker } from "@faker-js/faker";
import moment from "moment";

import { BookingModel } from "../../models/BookingModel.js";
import UsersController from "../../controllers/UsersController.js";
import { docClient } from "../../dynamoDb/dynamoDb.js";

const getBookingsCount = async (start, end) => {

  try {

    let params = {
        "TableName": "Bookings",
        "FilterExpression": "#d >= :start AND #d <= :end",
        "ExpressionAttributeValues": {
          ":start": start,
          ":end": end
        },
        "ExpressionAttributeNames": {
          "#d": "date"
        }
    };

    const getBookings = new ScanCommand(params);
    return await docClient.send(getBookings);

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: error.message })
    }
  }
}

export const getBookings = async (offset, limit) => {

  try {

    const start = moment().subtract(7, 'days').toISOString();
    const end = moment().add(7, 'days').toISOString();

    const getCount = await getBookingsCount(start, end);

    let results = [];
    let nextToken = undefined;
    let hasMoreData = true;
    let startKey = null;

    while (hasMoreData) {
        
        const statementParams = {
            Statement: `
                SELECT * 
                FROM "Bookings" 
                WHERE "date" >= ? AND "date" <= ?
            `,
            Parameters: [start, end],
            ConsistentRead: true,
            Limit: 100,
            NextToken: nextToken,
            ExclusiveStartKey: startKey
        };
        
        const command = new ExecuteStatementCommand(statementParams);
        const response = await docClient.send(command);

        if ((response.Items) && (results.length < limit)) {

            const endSlice = Math.abs(results.length - limit); 
            results = results.concat(response.Items.slice(0, endSlice));
            startKey = results.at(-1).date;

        }

        // Update nextToken for the next iteration
        nextToken = response.NextToken;

        // Check if there are more pages
        hasMoreData = nextToken !== undefined;
    }

    if (results.length > offset) {
      results = results.slice(offset);
    }

    const emails = results.map((item) => {
      return {
        "email": item["user_email"]
      }
    });

    const userController = new UsersController();
    const users = await userController.getUsers(emails);

    return {
      statusCode: 200,
      body: JSON.stringify({
        count: getCount.Count,
        results,
        users: users
      })
    }

  } catch(error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: error.message })
    }
  }

};

export const createBookingsTable = async () => {
  
  try {

    const model = new BookingModel();
    await model.createBookingsTable();

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "Bookings table successfully created "})
    }

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: error.message })
    }
    
  }

};

export const seedBookingsTable = async () => {

  // This is just an example of how table has been seeded
  // The real script is in file seedBookingsScript.js
  let counter = 0;
  const seedData = [
      {
          TableName: 'Bookings',
          Item: {
              'id': counter += 1,
              'user_email': faker.internet.email(),
              'date': faker.date.between({ from: '2025-01-01T00:00:00.000Z', to: '2026-01-01T00:00:00.000Z' })
          }
      }
  ];

  const params = {
      RequestItems: {
          'Bookings': seedData.map(item => ({
              PutRequest: {
                  Item: item.Item
              }
          }))
      }
  };

  try {

    const seedBookings = new BatchWriteCommand(params);
    const getResponse = await docClient.send(seedBookings);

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