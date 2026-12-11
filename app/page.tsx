"use client"

import { useEffect, useState } from "react"
import { api, type Kategorie } from "./api"
import Opis from "./Opis"

export default function StronaGlowna() {
  const [kategorie, ustawKategorie] = useState<Kategorie>([])
  const [blad, ustawBlad] = useState(false)

  useEffect(() => {
    api.kategorie.query().then(ustawKategorie).catch(() => ustawBlad(true))
  }, [])

  if (blad) return <p role="alert">Nie udało się pobrać kategorii. <a href="/">Spróbuj ponownie</a></p>
  if (!kategorie.length) return <p role="status">Ładowanie kategorii…</p>

  return (
    <div className="py-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {kategorie.map(kategoria => (
          <a key={kategoria.slug} href={`/slownik/${kategoria.slug}`}
            className="group relative bg-background rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 block">
            <div className="relative w-full aspect-square overflow-hidden">
              <img src={kategoria.obrazek} alt="" width="300" height="300"
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" />
            </div>
            <div className="p-4">
              <h3 className="text-2xl md:text-3xl font-display text-primary">{kategoria.nazwa}</h3>
            </div>
          </a>
        ))}
      </div>
      <Opis />
    </div>
  )
}
