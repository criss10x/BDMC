import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { guideInputs } from './guides.mjs'

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        ...guideInputs,
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        photos: fileURLToPath(new URL('./photos/index.html', import.meta.url))
      }
    }
  }
})
