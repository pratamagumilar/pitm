export default defineNuxtRouteMiddleware(() => {
  const { loggedIn, user } = useUserSession()
  if (!loggedIn.value) return navigateTo('/login')
  if (user.value?.role !== 'OPERASIONAL' && user.value?.role !== 'DIREKSI') return navigateTo('/')
})
