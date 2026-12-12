import type { Metadata } from "next"
import type { ReactNode } from "react"
import "./mowis.css"
import "./style.css"

export const metadata: Metadata = {
  title: "Mówiś – polsko-angielski słownik obrazkowy",
  description: "Poznaj angielskie słówka, posłuchaj wymowy i rozwiąż krótki quiz.",
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.ico" },
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl" className="__variable_ef5808 __variable_e1c3fb">
      <body className="bg-background font-body min-h-screen flex flex-col">
        <header className="w-full py-3 sm:py-4 md:py-6 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl flex justify-center">
            <a href="/" aria-label="Mówiś – strona główna" className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-[480px]">
              <img src="/mowis-logo.png" alt="Mówiś – słownik obrazkowy" width="1317" height="619" className="w-full h-auto" />
            </a>
          </div>
        </header>
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl flex-1">
          {children}
        </main>
        <footer className="text-center text-primary py-8 px-4">
          <p>© Mówiś · Projekt stworzyliśmy we dwójkę, dzieląc się pracą nad frontendem i backendem.</p>
          <a href="/admin">Panel administratora</a>
          <span aria-hidden="true"> · </span>
          <a href="https://github.com/Xevrrer/slownik-obrazkowy">Kod na GitHubie</a>
        </footer>
      </body>
    </html>
  )
}
