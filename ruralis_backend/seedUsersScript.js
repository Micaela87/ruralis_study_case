import { faker } from "@faker-js/faker";
import * as fs from "node:fs"

const emails = JSON.parse(fs.readFileSync("./data.json")).map((item) => {
    return { email: item.Item.user_email };
});
const users = [];

for (let i = 0; i < emails.length; i++) {

    const user = {
        TableName: 'Users',
        Item: {
            'id': i + 1,
            'email': emails[i],
            'first_name': faker.person.firstName(),
            'last_name': faker.person.lastName()
        }
    };

    users.push(user);
}

fs.writeFile("./users.json", JSON.stringify(users), (err) => {
    if (err) {
        console.log(err);
    }
});