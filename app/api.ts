import { createTRPCClient, httpLink } from "@trpc/client"
import type { inferRouterOutputs } from "@trpc/server"
import type { AppRouter } from "@/server/router"

export const api = createTRPCClient<AppRouter>({
  links: [httpLink({ url: "/api/trpc" })],
})

type Dane = inferRouterOutputs<AppRouter>
export type Kategorie = Dane["kategorie"]
export type Kategoria = Dane["slowa"]
export type Slowo = Kategoria["slowa"][number]
export type Wynik = Dane["sprawdz"]
export type Karta = Dane["admin"]["lista"][number]
