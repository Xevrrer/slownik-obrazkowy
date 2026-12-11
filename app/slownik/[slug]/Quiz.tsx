import { useState } from "react"
import { api, type Slowo, type Wynik } from "@/app/api"

function losuj(slowa: Slowo[], ile: number) {
  const pula = [...slowa]
  const wybrane: Slowo[] = []
  while (wybrane.length < ile && pula.length > 0) {
    const indeks = Math.floor(Math.random() * pula.length)
    wybrane.push(pula.splice(indeks, 1)[0])
  }
  return wybrane
}

function przygotujPytania(slowa: Slowo[]) {
  return losuj(slowa, 5).map(slowo => {
    const inne = slowa.filter(s => s.polski !== slowo.polski)
    const opcje = losuj([slowo, ...losuj(inne, 2)], 3)
    return { slowo, opcje }
  })
}

type Props = { slowa: Slowo[], posluchaj: (slowo: Slowo) => void }

export default function Quiz({ slowa, posluchaj }: Props) {
  const [pytania, ustawPytania] = useState(() => przygotujPytania(slowa))
  const [numer, ustawNumer] = useState(0)
  const [punkty, ustawPunkty] = useState(0)
  const [wynik, ustawWynik] = useState<Wynik>()
  const [czekam, ustawCzekam] = useState(false)
  const [blad, ustawBlad] = useState(false)

  if (numer === pytania.length) {
    return (
      <section className="quiz shadow-md" aria-live="polite">
        <h2 className="text-3xl font-display">Twój wynik: {punkty} / {pytania.length}</h2>
        <button className="przycisk" onClick={() => {
          ustawPytania(przygotujPytania(slowa))
          ustawPunkty(0)
          ustawNumer(0)
        }}>Zagraj ponownie</button>
      </section>
    )
  }

  const { slowo, opcje } = pytania[numer]

  async function sprawdz(odpowiedz: string) {
    ustawCzekam(true)
    ustawBlad(false)
    try {
      const odpowiedzApi = await api.sprawdz.mutate({ id: slowo.id, odpowiedz })
      ustawWynik(odpowiedzApi)
      if (odpowiedzApi.poprawna) ustawPunkty(punkty + 1)
    } catch {
      ustawBlad(true)
    } finally {
      ustawCzekam(false)
    }
  }

  return (
    <section className="quiz shadow-md">
      <p>Pytanie {numer + 1} z {pytania.length}</p>
      <h2 className="text-2xl font-display">Co znaczy „<span lang="en">{slowo.angielski}</span>”?</h2>
      <button onClick={() => posluchaj(slowo)} aria-label="Posłuchaj wymowy">
        <img src={slowo.obrazek} width="175" height="175" alt="" />
        Posłuchaj wymowy
      </button>
      <div className="odpowiedzi">
        {opcje.map(opcja => (
          <button key={opcja.id} disabled={czekam || !!wynik}
            className={opcja.polski === wynik?.tlumaczenie ? "gotowe" : ""}
            onClick={() => sprawdz(opcja.polski)}>
            {opcja.polski}
          </button>
        ))}
      </div>
      {blad && <p role="alert">Nie udało się sprawdzić odpowiedzi. Spróbuj jeszcze raz.</p>}
      {wynik && (
        <div role="status">
          <p>{wynik.poprawna ? "Brawo!" : "Poprawna odpowiedź: " + wynik.tlumaczenie}</p>
          <button className="przycisk" onClick={() => {
            ustawWynik(undefined)
            ustawNumer(numer + 1)
          }}>{numer + 1 === pytania.length ? "Zobacz wynik" : "Następne pytanie"}</button>
        </div>
      )}
    </section>
  )
}
