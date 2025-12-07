import { faker } from "@faker-js/faker";
import * as fs from "node:fs"

const items = [];

for (let i = 0; i < 1000; i++) {

    const item = {
        TableName: 'Bookings',
        Item: {
            'id': i + 1,
            'user_email': faker.internet.email(),
            'date': faker.date.between({ from: '2025-01-01T00:00:00.000Z', to: '2026-01-01T00:00:00.000Z' })
        }
    };

    items.push(item);
}

fs.writeFile("./data.json", JSON.stringify(items), (err) => {
    if (err) {
        console.log(err);
    }
})