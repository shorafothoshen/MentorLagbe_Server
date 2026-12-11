import { MongoClient } from 'mongodb';
import { Bookmark, Payment, User,Application, Tuition } from '../types/databseCollectionsTypes.ts';
const mongoUri = process.env.MONGODB_DATABASE_URI;

if (!mongoUri) {
  throw new Error("MONGODB_DATABASE_URI must be set before the server starts.");
}

// client ta ager code e define kora chilo na
const client = new MongoClient(mongoUri);

let isConnected = false;

export async function connectToMongoDB() {
  if (isConnected) return client;

  try {
    await client.connect();
    isConnected = true;
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.error("MongoDB connection failed:", err);
    throw err; 
  }
}

// Top-level await: collection use korar age connection ready thakbe
await connectToMongoDB();

export const db = client.db("Mentor_Lagbe");

export const users = db.collection<User>("user");
export const tuitions = db.collection<Tuition>("tuitions");
export const applications = db.collection<Application>("applications");
export const payments = db.collection<Payment>("payments");
export const bookmarks = db.collection<Bookmark>("bookmarks");

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  if (!isConnected) return;
  await client.close();
  isConnected = false;
}