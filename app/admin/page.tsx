"use client"

import { useEffect, useState, type FormEvent } from "react"
import { TRPCClientError } from "@trpc/client"
import { api, type Karta, type Kategorie } from "../api"
import "./admin.css"

export default function Panel() {
  const [karty, ustawKarty] = useState<Karta[]>([])
  const [kategorie, ustawKategorie] = useState<Kategorie>([])
  const [szukaj, ustawSzukaj] = useState("")
  const [temat, ustawTemat] = useState("")
  const [ukryte, ustawUkryte] = useState(false)
  const [edycja, ustawEdycje] = useState<Karta | null>(null)
  const [komunikat, ustawKomunikat] = useState("")
  const [czekam, ustawCzekam] = useState(true)

  async function wczytaj() {
    const [lista, tematy] = await Promise.all([
      api.admin.lista.query(), api.kategorie.query(),
    ])
    ustawKategorie(tematy)
    ustawKarty(lista)
  }

  useEffect(() => {
    api.admin.sesja.query()
      .then(async aktywna => { if (aktywna) await wczytaj() })
      .catch(() => ustawKomunikat("Nie udało się połączyć z serwerem."))
      .finally(() => ustawCzekam(false))
  }, [])

  async function zaloguj(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const dane = new FormData(event.currentTarget)
    ustawCzekam(true)
    ustawKomunikat("")
    try {
      await api.admin.zaloguj.mutate({
        login: String(dane.get("login")),
        haslo: String(dane.get("haslo")),
      })
      await wczytaj()
    } catch (error) {
      const kod = error instanceof TRPCClientError && error.data?.code
      if (kod === "UNAUTHORIZED") ustawKomunikat("Błędny login lub hasło.")
      else if (kod === "TOO_MANY_REQUESTS") ustawKomunikat("Spróbuj ponownie za minutę.")
      else ustawKomunikat("Logowanie jest teraz niedostępne.")
    } finally {
      ustawCzekam(false)
    }
  }

  async function wyloguj() {
    try {
      await api.admin.wyloguj.mutate()
      window.location.replace("/admin")
    } catch {
      ustawKomunikat("Nie udało się wylogować. Spróbuj ponownie.")
    }
  }

  async function zapisz(event: FormEvent) {
    event.preventDefault()
    if (!edycja) return
    const { id, polski, widoczne } = edycja
    ustawCzekam(true)
    try {
      const zapis = await api.admin.zapisz.mutate({ id, polski, widoczne })
      ustawKarty(karty.map(k => k.id === id ? { ...k, ...zapis } : k))
      ustawEdycje(null)
      ustawKomunikat(`Zapisano „${zapis.angielski}”.`)
    } catch (error) {
      if (error instanceof TRPCClientError && error.data?.code === "UNAUTHORIZED") {
        ustawKarty([])
        ustawEdycje(null)
        ustawKomunikat("Sesja wygasła. Zaloguj się ponownie.")
      } else {
        ustawKomunikat(error instanceof TRPCClientError && error.data?.code === "BAD_REQUEST"
          ? error.message : "Nie udało się zapisać zmian.")
      }
    } finally {
      ustawCzekam(false)
    }
  }

  if (!karty.length) return (
    <form className="panel logowanie shadow-md" onSubmit={zaloguj}>
      <h1 className="font-display text-2xl">Panel administratora</h1>
      <label>Login<input name="login" autoComplete="username" required maxLength={50} /></label>
      <label>Hasło<input name="haslo" type="password" autoComplete="current-password" required maxLength={200} /></label>
      {komunikat && <p role="alert">{komunikat}</p>}
      <button className="przycisk" disabled={czekam}>Zaloguj się</button>
    </form>
  )

  const wyniki = karty.filter(k =>
    (!temat || k.kategoriaSlug === temat) &&
    (!ukryte || !k.widoczne) &&
    (k.angielski + " " + k.polski).toLowerCase().includes(szukaj.trim().toLowerCase())
  )

  return (
    <div className="panel">
      <div className="pasek">
        <h1 className="font-display text-3xl">Zarządzaj słówkami</h1>
        <button className="link" onClick={wyloguj}>Wyloguj się</button>
      </div>
      {edycja ? (
        <form className="edycja shadow-md" onSubmit={zapisz}>
          <img src={edycja.obrazek} width="120" height="120" alt="" />
          <h2 className="font-display text-2xl" lang="en">{edycja.angielski}</h2>
          <label>Polskie tłumaczenie
            <input required maxLength={100} value={edycja.polski}
              onChange={e => ustawEdycje({ ...edycja, polski: e.target.value })} />
          </label>
          <label><input type="checkbox" checked={edycja.widoczne}
            onChange={e => ustawEdycje({ ...edycja, widoczne: e.target.checked })} />
            Widoczne w słowniku i quizie
          </label>
          <button type="button" className="link"
            onClick={() => ustawEdycje({ ...edycja, polski: edycja.oryginal, widoczne: true })}>
            Przywróć wersję początkową
          </button>
          {komunikat && <p role="alert">{komunikat}</p>}
          <div className="pasek">
            <button disabled={czekam || !edycja.polski.trim()} className="przycisk">Zapisz zmiany</button>
            <button disabled={czekam} type="button" className="link" onClick={() => {
              ustawEdycje(null)
              ustawKomunikat("")
            }}>Anuluj</button>
          </div>
        </form>
      ) : (
        <>
          <div className="filtry">
            <label>Szukaj słówka
              <input type="search" placeholder="Po polsku lub angielsku" value={szukaj}
                onChange={e => ustawSzukaj(e.target.value)} />
            </label>
            <label>Kategoria
              <select value={temat} onChange={e => ustawTemat(e.target.value)}>
                <option value="">Wszystkie kategorie</option>
                {kategorie.map(k => <option key={k.slug} value={k.slug}>{k.nazwa}</option>)}
              </select>
            </label>
            <label><input type="checkbox" checked={ukryte}
              onChange={e => ustawUkryte(e.target.checked)} />Tylko ukryte</label>
          </div>
          <div className="pasek">
            <p>Liczba słówek: {wyniki.length} z {karty.length}</p>
            <p role="status">{komunikat}</p>
          </div>
          <ul>
            {wyniki.map(k => (
              <li key={k.id} className="wiersz">
                <img src={k.obrazek} alt="" width="58" height="58" loading="lazy" />
                <div>
                  <span lang="en" className="font-display text-xl">{k.angielski}</span>
                  {!k.widoczne && <strong> · Ukryte</strong>}
                  <p>{k.polski}</p>
                </div>
                <button className="link" aria-label={`Edytuj: ${k.angielski}`} onClick={() => {
                  ustawEdycje(k)
                  ustawKomunikat("")
                }}>Edytuj</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
