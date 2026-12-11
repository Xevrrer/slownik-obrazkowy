import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { TRPCError } from "@trpc/server"

const produkcja = process.env.NODE_ENV === "production"
const nazwa = produkcja ? "__Host-mowis" : "mowis"
const czas = 60 * 60

// Jeden administrator i jedna aktywna sesja na serwerze.
let sesja: { token: string, koniec: number } | undefined
const proby = new Map<string, number>()

function skrot(tekst: string) {
  return createHash("sha256").update(tekst).digest()
}

export async function zaloguj(login: string, haslo: string) {
  const hasloAdmina = process.env.ADMIN_PASSWORD
  if (!hasloAdmina) throw new TRPCError({ code: "FORBIDDEN" })

  const ip = (await headers()).get("x-real-ip") || "local"
  const licznik = proby.get(ip) || 0
  if (licznik >= 8) throw new TRPCError({ code: "TOO_MANY_REQUESTS" })

  if (login !== "admin" || !timingSafeEqual(skrot(haslo), skrot(hasloAdmina))) {
    if (!licznik) setTimeout(() => proby.delete(ip), 60_000).unref()
    proby.set(ip, licznik + 1)
    throw new TRPCError({ code: "UNAUTHORIZED" })
  }

  proby.delete(ip)
  const token = randomBytes(32).toString("hex")
  sesja = { token, koniec: Date.now() + czas * 1000 }
  const cookie = await cookies()
  cookie.set(nazwa, token, {
    httpOnly: true, secure: produkcja, sameSite: "strict", path: "/", maxAge: czas,
  })
}

export async function czyAdmin() {
  const token = (await cookies()).get(nazwa)?.value
  return !!sesja && sesja.koniec > Date.now() && token === sesja.token
}

export async function wyloguj() {
  if (await czyAdmin()) sesja = undefined
  const cookie = await cookies()
  cookie.set(nazwa, "", { path: "/", maxAge: 0, secure: produkcja, httpOnly: true })
}
