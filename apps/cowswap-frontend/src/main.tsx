/// <reference types="vite-plugin-svgr/client" />
import './polyfills'
import './styles/fonts.css'

// Hosts post UPDATE_PARAMS on iframe `load`. That event does not wait for the dynamic import
// below, and the widget listener lives in the imported chunk, so buffer messages here first.
import './earlyWidgetMessages'

async function bootstrap(): Promise<void> {
  if (import.meta.env.DEV) {
    // DevTools must register its store factory before cow-react creates the shared Jotai store.
    await import('jotai-devtools')
  }

  await import('./cow-react')
}

bootstrap()
