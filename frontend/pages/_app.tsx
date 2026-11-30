import { AppProps } from 'next/app'
import Head from 'next/head'
import '../styles/index.css'
import ChatWidget from '../components/ChatWidget'
import { ThemeProvider } from '../providers/theme-provider'
import { archivo, geistMono } from '../lib/fonts'
import AppShell from '../components/shell/AppShell'
import Meta from '../components/meta'

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        {/* viewport-fit=cover lets the bottom bar respect the phone safe-area inset */}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      {/* favicons and default og:image (previously rendered by the old Layout) */}
      <Meta />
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
        <ChatWidget showLauncher={false} />
      </ThemeProvider>
    </>
  )
}
