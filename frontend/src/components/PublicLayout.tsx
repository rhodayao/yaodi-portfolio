import { useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Cursor } from '../components/Cursor'
import { Preloader } from '../components/Preloader'
import { ScrollProgress } from '../components/ScrollProgress'

function resetScroll() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
}

function ScrollManager() {
  const location = useLocation()

  // 浏览器默认的滚动恢复会把首页的滚动位置带到详情页
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  useLayoutEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo
    if (target) return

    resetScroll()
    const frame = requestAnimationFrame(resetScroll)
    const timer = window.setTimeout(resetScroll, 80)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [location.pathname, location.state])

  return null
}

export function PublicLayout() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash || location.pathname !== '/') return
    const id = location.hash.slice(1)
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.pathname, location.hash])

  return (
    <div className="public-site">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <ScrollManager />
      <Cursor />
      <Preloader />
      <ScrollProgress />
      <Header />
      <main id="main" className="public-main">
        <div className="route-page" key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}