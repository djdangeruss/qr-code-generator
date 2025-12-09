import { users, qrCodes, type User, type InsertUser, type QRCode, type InsertQRCode } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getQRCodesByUser(userId: number): Promise<QRCode[]>;
  getQRCode(id: number): Promise<QRCode | undefined>;
  createQRCode(qrCode: InsertQRCode & { ownerUserId: number }): Promise<QRCode>;
  deleteQRCode(id: number): Promise<void>;
  countQRCodesByUser(userId: number): Promise<number>;
  
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getQRCodesByUser(userId: number): Promise<QRCode[]> {
    return db.select().from(qrCodes).where(eq(qrCodes.ownerUserId, userId));
  }

  async getQRCode(id: number): Promise<QRCode | undefined> {
    const [qr] = await db.select().from(qrCodes).where(eq(qrCodes.id, id));
    return qr || undefined;
  }

  async createQRCode(qrCode: InsertQRCode & { ownerUserId: number }): Promise<QRCode> {
    const [created] = await db
      .insert(qrCodes)
      .values(qrCode)
      .returning();
    return created;
  }

  async deleteQRCode(id: number): Promise<void> {
    await db.delete(qrCodes).where(eq(qrCodes.id, id));
  }

  async countQRCodesByUser(userId: number): Promise<number> {
    const codes = await db.select().from(qrCodes).where(eq(qrCodes.ownerUserId, userId));
    return codes.length;
  }
}

export const storage = new DatabaseStorage();
