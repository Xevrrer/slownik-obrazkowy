"use client"

import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import { api, type Kategoria, type Slowo } from "@/app/api"
import Quiz from "./Quiz"

export default function StronaKategorii() {
  const { slug } = useParams<{ slug: string }>()
  const [temat, ustawTemat] = useState<Kategoria>()
  const [blad, ustawBlad] = useState("")
  const [odsluchane, ustawOdsluchane] = useState<string[]>([])
  const [quiz, ustawQuiz] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    api.slowa.query({ slug }).then(ustawTemat).catch(() => {
      ustawBlad("Nie udało się wczytać tej kategorii.")
    })
    ustawOdsluchane(JSON.parse(localStorage.getItem(slug) || "[]"))
  }, [slug])

  async function posluchaj(slowo: Slowo) {
    if (!audio.current) return
    ustawBlad("")
    audio.current.src = slowo.audio
    try {
      await audio.current.play()
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        ustawBlad("Nie udało się odtworzyć nagrania. Spróbuj ponownie.")
      }
      return
    }
    if (!odsluchane.includes(slowo.id)) {
      const lista = [...odsluchane, slowo.id]
      ustawOdsluchane(lista)
      localStorage.setItem(slug, JSON.stringify(lista))
    }
  }

  if (!temat) return (
    <p role="status">{blad || "Ładowanie słówek…"} {blad && <a href="/">Wróć do kategorii</a>}</p>
  )

  const liczba = temat.slowa.filter(s => odsluchane.includes(s.id)).length
  const procent = Math.round(liczba / temat.slowa.length * 100)
  return (
    <div className="container mx-auto px-4 py-8">
      <audio ref={audio} />
      <div className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-display text-primary mb-6">{temat.tytul}</h1>
        <div className="h-4 w-full bg-gray-200 rounded-full overflow-hidden mb-2">
          <div className="h-full bg-accent transition-all duration-300" style={{ width: procent + "%" }} />
        </div>
        <p className="text-lg text-primary/80">
          Postęp: {procent}% ({liczba} / {temat.slowa.length} słów)
        </p>
        <button className="przycisk" onClick={() => ustawQuiz(!quiz)}>
          {quiz ? "Wróć do słówek" : "Zagraj w quiz"}
        </button>
        {blad && <p role="alert">{blad}</p>}
      </div>

      {quiz ? <Quiz slowa={temat.slowa} posluchaj={posluchaj} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {temat.slowa.map(slowo => (
            <button key={slowo.id} onClick={() => posluchaj(slowo)}
              className="bg-background rounded-2xl shadow-md overflow-hidden flex flex-col group hover:shadow-lg transition-shadow duration-200"
              aria-label={`Posłuchaj: ${slowo.angielski} (${slowo.polski})`}>
              <span className="relative w-full aspect-square overflow-hidden">
                <span className={`znak ${odsluchane.includes(slowo.id) ? "gotowe" : ""}`} aria-hidden="true">✓</span>
                <span className="glosnik" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6 M19 5q7 7 0 14" />
                  </svg>
                </span>
                <img src={slowo.obrazek} alt="" width="300" height="300" loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="p-4 w-full text-center">
                <span lang="en" className="block text-xl font-display text-primary">{slowo.angielski}</span>
                <span className="text-primary/70">({slowo.polski})</span>
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <a className="text-primary hover:underline font-medium" href="/">← Wróć do strony głównej</a>
        <h2 className="text-xl md:text-2xl font-display text-primary/80 mt-12 mb-6">{temat.naglowek}</h2>
        <div className="prose prose-lg max-w-none text-primary/90">
          {temat.opis.split("\n").map((akapit, i) => <p key={i} className="mb-8">{akapit}</p>)}
        </div>
      </div>
    </div>
  )
}
