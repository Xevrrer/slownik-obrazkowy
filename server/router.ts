import { initTRPC, TRPCError } from "@trpc/server"
import { z } from "zod"
import { getDb } from "./db"

const t = initTRPC.create()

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
        include: { slowa: { orderBy: { kolejnosc: "asc" } } },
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
      const slowo = await getDb().slowo.findUnique({ where: { id: input.id } })
      if (!slowo) throw new TRPCError({ code: "NOT_FOUND" })

      return {
        poprawna: input.odpowiedz === slowo.polski,
        tlumaczenie: slowo.polski,
      }
    }),
})

export type AppRouter = typeof appRouter
