// Alternate build entry point. Pin the tested bundle before releasing.
// Keep the Room binding/class and its SQLite data; never roll back credentials.
import { Room as StandardRoom } from "./worker.js";
export { default } from "./worker.js";

export class Room extends StandardRoom {
  get webhooksPaused() { return true; }
}
