/// <reference types="vite-plugin-svgr/client" />
import './polyfills'
import './styles/fonts.css'

async function bootstrap(): Promise<void> {
  if (import.meta.env.DEV) {
    // DevTools must register its store factory before cow-react creates the shared Jotai store.
    await import('jotai-devtools')
  }

  await import('./cow-react')
}

bootstrap()
