import { AppProps } from 'next/app'
import '../styles/index.css'
import ChatWidget from '../components/ChatWidget'
import { ThemeProvider } from '../providers/theme-provider'

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem storageKey="theme" disableTransitionOnChange>
      <Component {...pageProps} />
      <ChatWidget />
    </ThemeProvider>
  )
}
