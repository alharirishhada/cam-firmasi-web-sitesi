// Loads the site data from src/data through Vite and saves it as JSON for the backend
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})
const load = (file) => server.ssrLoadModule('/src/data/' + file)

const data = {
  categories: (await load('categories.ts')).categorySeed,
  products: (await load('products.ts')).productSeed,
  accessories: (await load('accessories.ts')).accessorySeed,
  services: (await load('services.ts')).serviceSeed,
  projects: (await load('projects.ts')).projectSeed,
  faqs: (await load('faqs.ts')).faqSeed,
  quotes: (await load('inbox.ts')).quoteSeed,
  messages: (await load('inbox.ts')).messageSeed,
  content: (await load('site.ts')).contentSeed,
  settings: (await load('site.ts')).settingsSeed,
}

await server.close()
writeFileSync('../backend/db/seed-data.json', JSON.stringify(data, null, 2))
console.log('Exported ✅ -> backend/db/seed-data.json')