import type { RouterScrollBehavior } from 'vue-router'

const CHECK_INTERVAL_MS = 50
const MAX_WAIT_MS = 3000
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const

/**
 * Most views load their content after mounting, so the page may still be too short to go back to
 * where it was. Resolves to whether to go: not if the user did something or left in the meantime.
 */
function waitForHeight(top: number): Promise<boolean> {
  const { pathname } = window.location
  const deadline = Date.now() + MAX_WAIT_MS

  return new Promise((resolve) => {
    function finish(canScroll: boolean) {
      clearTimeout(timer)
      USER_SCROLL_EVENTS.forEach((name) => window.removeEventListener(name, cancel))
      resolve(canScroll)
    }

    function cancel() {
      finish(false)
    }

    function check() {
      if (window.location.pathname !== pathname) return finish(false)

      const maxTop = document.documentElement.scrollHeight - window.innerHeight
      if (maxTop >= top || Date.now() >= deadline) return finish(true)

      timer = setTimeout(check, CHECK_INTERVAL_MS)
    }

    let timer: ReturnType<typeof setTimeout> | undefined
    USER_SCROLL_EVENTS.forEach((name) => window.addEventListener(name, cancel, { passive: true }))
    check()
  })
}

/**
 * A new view starts at the top; going back or forward returns to where it was. Changes in the
 * query alone (tabs, filters, pages) don't move the page. Always `instant`, since `main.css` makes
 * scrolling smooth.
 */
export const scrollBehavior: RouterScrollBehavior = async (to, from, savedPosition) => {
  if (savedPosition) {
    return (await waitForHeight(savedPosition.top)) && { ...savedPosition, behavior: 'instant' }
  }

  if (to.hash) return { el: to.hash, behavior: 'instant' }
  if (to.path === from.path) return false

  return { left: 0, top: 0, behavior: 'instant' }
}
