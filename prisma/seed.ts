import "dotenv/config"
import { getDb } from "../server/db"
import kategorie from "./slownik.json"

const db = getDb()

async function seed() {
  const tematy = kategorie.map(({ slowa, ...temat }, kolejnosc) => ({
    ...temat, kolejnosc,
  }))

  const slowa = kategorie.flatMap(kategoria =>
    kategoria.slowa.map((slowo, kolejnosc) => ({
      ...slowo, kolejnosc, kategoriaSlug: kategoria.slug,
    }))
  )

  // Dzięki stałym identyfikatorom kolejne uruchomienia pomijają istniejące wpisy.
  const [k, s] = await db.$transaction([
    db.kategoria.createMany({ data: tematy, skipDuplicates: true }),
    db.slowo.createMany({ data: slowa, skipDuplicates: true }),
  ])
  console.log(`Dodano kategorii: ${k.count}, słówek: ${s.count}.`)
}

seed().catch(error => {
  console.error(error)
  process.exitCode = 1
}).finally(() => db.$disconnect())
