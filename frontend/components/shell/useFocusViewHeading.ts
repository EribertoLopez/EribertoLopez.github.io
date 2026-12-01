import { useEffect } from 'react'
import { useRouter } from 'next/router'

/**
 * After client-side navigation, move focus to the new view's heading so keyboard and
 * screen reader users land at the top of the new content. Not run on the first load.
 */
export function useFocusViewHeading() {
  const router = useRouter()
  useEffect(() => {
    const onDone = () => {
      window.requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>('#main [data-view-heading]')
        if (heading) heading.focus({ preventScroll: false })
      })
    }
    router.events.on('routeChangeComplete', onDone)
    return () => router.events.off('routeChangeComplete', onDone)
  }, [router.events])
}
