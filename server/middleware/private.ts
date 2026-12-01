export default defineEventHandler((event) => {
  if (!event.path.startsWith('/_nuxt/')) setResponseHeader(event, 'cache-control', 'private, no-store')
})
