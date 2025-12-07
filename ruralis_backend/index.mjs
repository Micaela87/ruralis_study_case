import BookingsController from "./controllers/BookingsController.js";

const controller = new BookingsController();
export const handler = controller.getBookings;