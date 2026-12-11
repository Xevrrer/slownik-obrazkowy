import { initTRPC, TRPCError } from "@trpc/server"
import { z } from "zod"
import { getDb } from "./db"
import { czyAdmin, wyloguj, zaloguj } from "./admin"
import slownik from "../prisma/slownik.json"

const t = initTRPC.create()
const dlaAdmina = t.procedure.use(async ({ next }) => {
  if (!await czyAdmin()) throw new TRPCError({ code: "UNAUTHORIZED" })
  return next()
})

const oryginaly = new Map(slownik.flatMap(k => k.slowa.map(s => [s.id, s.polski] as const)))

export const appRouter = t.router({
  kategorie: t.procedure.query(() => {
    return getDb().kategoria.findMany({
      select: { slug: true, nazwa: true, obrazek: true },
      orderBy: { kolejnosc: "asc" },
    })
  }),

  slowa: t.procedure
    .input(z.object({ slug: z.string().min(1).max(100) }))
    .query(async ({ input }) => {
      const kategoria = await getDb().kategoria.findUnique({
        where: { slug: input.slug },
        include: { slowa: { where: { widoczne: true }, orderBy: { kolejnosc: "asc" } } },
      })

      if (!kategoria) throw new TRPCError({ code: "NOT_FOUND" })
      return kategoria
    }),

  sprawdz: t.procedure
    .input(z.object({
      id: z.string().min(1).max(100),
      odpowiedz: z.string().trim().min(1).max(100),
    }))
    .mutation(async ({ input }) => {
      const slowo = await getDb().slowo.findUnique({ where: { id: input.id, widoczne: true } })
      if (!slowo) throw new TRPCError({ code: "NOT_FOUND" })

      return {
        poprawna: input.odpowiedz === slowo.polski,
        tlumaczenie: slowo.polski,
      }
    }),

  admin: t.router({
    sesja: t.procedure.query(() => czyAdmin()),
    zaloguj: t.procedure
      .input(z.object({ login: z.string().max(50), haslo: z.string().max(200) }))
      .mutation(({ input }) => zaloguj(input.login, input.haslo)),
    wyloguj: t.procedure.mutation(() => wyloguj()),

    lista: dlaAdmina.query(async () => {
      const slowa = await getDb().slowo.findMany({
        orderBy: [{ kategoriaSlug: "asc" }, { kolejnosc: "asc" }],
      })
      return slowa.map(s => ({ ...s, oryginal: oryginaly.get(s.id) ?? s.polski }))
    }),

    zapisz: dlaAdmina
      .input(z.object({
        id: z.string().min(1).max(100),
        polski: z.string().trim().min(1).max(100),
        widoczne: z.boolean(),
      }))
      .mutation(({ input }) => getDb().$transaction(async db => {
        const { id, polski, widoczne } = input
        const slowo = await db.slowo.findUnique({ where: { id } })
        if (!slowo) throw new TRPCError({ code: "NOT_FOUND" })

        const inne = await db.slowo.findMany({
          where: { kategoriaSlug: slowo.kategoriaSlug, id: { not: id }, widoczne: true },
          select: { polski: true },
        })
        if (!widoczne && inne.length < 5) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Zostaw co najmniej 5 słów do quizu." })
        }
        if (widoczne && inne.some(s => s.polski.toLowerCase() === polski.toLowerCase())) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Takie tłumaczenie już jest w tej kategorii." })
        }

        return db.slowo.update({ where: { id }, data: { polski, widoczne } })
      }, { isolationLevel: "Serializable" })),
  }),
})

export type AppRouter = typeof appRouter
