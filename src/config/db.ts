import { MongoClient } from 'mongodb';
import { Bookmark, Payment, User,Application, Tuition } from '../types/databseCollectionsTypes.ts';

const mongoUri = process.env.MONGODB_DATABASE_URI;

if (!mongoUri) {
  throw new Error("MONGODB_DATABASE_URI must be set before the server starts.");
}

export const client = new MongoClient(mongoUri);
let connection: Promise<MongoClient> | undefined;

export async function connectToMongoDB() {
  connection ??= client.connect();
  await connection;
  return client;
}

export const db = client.db("Mentor_Lagbe");

export const users = db.collection<User>("user");
export const tuitions = db.collection<Tuition>("tuitions");
export const applications = db.collection<Application>("applications");
export const payments = db.collection<Payment>("payments");
export const bookmarks = db.collection<Bookmark>("bookmarks");

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  connection = undefined;
  await client.close();
}