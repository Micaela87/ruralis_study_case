import { createBookingsTable, seedBookingsTable, getBookings } from "../lambda/bookingsLamba/handlers.mjs";

export default class BookingsController {

  // Route /getBookings - paginated
  async getBookings(event) {
    
    const limit = Number(event.page) * 10;
    const offset = (limit - 10);
  
    return await getBookings(offset, limit);
  }
  
  // Route /createBookingsTable
  async createTable() {
    return await createBookingsTable();
  }

  // Route /seedBookingsTable
  async seedTable() {
    return await seedBookingsTable();
  }
}