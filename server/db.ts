import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import { PrismaClient } from "../generated/prisma/client"

let db: PrismaClient

// W czasie budowania strony Next.js nie ma jeszcze dostępu do bazy.
export function getDb() {
  if (!db) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error("Brak zmiennej DATABASE_URL")
    db = new PrismaClient({ adapter: new PrismaMariaDb(url) })
  }
  return db
}
