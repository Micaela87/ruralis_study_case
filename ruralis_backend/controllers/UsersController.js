import { createUsersTable, getUsers, seedUsersTable } from "../lambda/usersLamba/handlers.mjs"

export default class UsersController {
    
    // No route for this function
    async getUsers(emails) {
        return await getUsers(emails);
    }

    // Route /createUsersTable
    async createTable() {
        return await createUsersTable();
    }

    // Route /seedUsersTable
    async seedTable() {
        return await seedUsersTable();
    }
}