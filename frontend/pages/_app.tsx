import { AppProps } from 'next/app'
import '../styles/index.css'
import ChatWidget from '../components/ChatWidget'
import { ThemeProvider } from '../providers/theme-provider'
import { archivo, geistMono } from '../lib/fonts'
import AppShell from '../components/shell/AppShell'

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      {/* Pages Router: expose the next/font families as CSS variables on :root so every element (and portals) can use them. */}
      <style jsx global>{`
        :root {
          --font-text: ${archivo.style.fontFamily};
          --font-display: ${archivo.style.fontFamily};
          --font-mono: ${geistMono.style.fontFamily};
        }
      `}</style>
      <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem storageKey="theme" disableTransitionOnChange>
        <AppShell>
          <Component {...pageProps} />
        </AppShell>
        <ChatWidget />
      </ThemeProvider>
    </>
  )
}
