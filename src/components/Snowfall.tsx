'use client'

import { useEffect, useRef } from 'react'

type Flake = {
  x: number
  y: number
  r: number
  speedY: number
  drift: number
  phase: number
  opacity: number
}

type SnowOnCard = {
  x: number
  y: number
  r: number
  opacity: number
}

type FallingSnow = {
  x: number
  y: number
  r: number
  opacity: number
  speedY: number
  drift: number
  phase: number
  timeLeft: number
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activityTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isInactiveRef = useRef(false)
  const snowOnCardsRef = useRef<Map<string, SnowOnCard[]>>(new Map())
  const fallingSnowRef = useRef<FallingSnow[]>([])
  const lastActivityRef = useRef(Date.now())
  const handleActivityRef = useRef<(() => void) | null>(null)
  const handleScrollRef = useRef<(() => void) | null>(null)

  const INACTIVITY_THRESHOLD = 5000 // 5 seconds
  const FALLING_DURATION = 2000 // 2 seconds for snow to fall

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let animId = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    const count = Math.min(85, Math.max(35, Math.floor(width / 18)))
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      speedY: 0.45 + Math.random() * 1.1,
      drift: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.25 + Math.random() * 0.5,
    }))

    let tick = 0

    const getCardElements = () => {
      return document.querySelectorAll('.menu-card')
    }

    const addSnowToCard = (cardId: string, snowOnCard: SnowOnCard[]) => {
      if (!snowOnCardsRef.current.has(cardId)) {
        snowOnCardsRef.current.set(cardId, [])
      }
      const existing = snowOnCardsRef.current.get(cardId)!
      existing.push(...snowOnCard)
    }

    const getSnowOnCard = (cardId: string): SnowOnCard[] => {
      return snowOnCardsRef.current.get(cardId) || []
    }

    const renderSnowOnCards = () => {
      const cards = getCardElements()
      cards.forEach((card, index) => {
        const cardId = `card-${index}`
        const rect = card.getBoundingClientRect()
        
        // Skip if card is not visible
        if (rect.top > height || rect.bottom < 0 || rect.left > width || rect.right < 0) {
          return
        }

        const cardSnow = getSnowOnCard(cardId)
        
        // Draw snow on card - accumulate at the top
        for (const snow of cardSnow) {
          const screenX = snow.x
          const screenY = snow.y
          
          ctx.beginPath()
          ctx.arc(screenX, screenY, snow.r, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${snow.opacity.toFixed(2)})`
          ctx.fill()
        }

        // If inactive, accumulate snow
        if (isInactiveRef.current && cardSnow.length < 80) {
          if (Math.random() > 0.80) {
            const snowCount = 2 + Math.floor(Math.random() * 3)
            for (let i = 0; i < snowCount; i++) {
              // Snow accumulates at the top of the card in a pile/snowdrift pattern
              const baseX = rect.left + Math.random() * rect.width
              const baseY = rect.top - Math.random() * 60 // Pile up above the card
              
              addSnowToCard(cardId, [{
                x: baseX,
                y: baseY,
                r: 1.5 + Math.random() * 2.8,
                opacity: 0.4 + Math.random() * 0.5,
              }])
            }
          }
        }
      })
    }

    const renderFallingSnow = (deltaTime: number) => {
      // Update and draw falling snow
      fallingSnowRef.current = fallingSnowRef.current.filter(snow => {
        snow.timeLeft -= deltaTime
        snow.y += snow.speedY
        snow.x += Math.sin(tick + snow.phase) * snow.drift

        // Calculate opacity fade
        const fadeProgress = 1 - (snow.timeLeft / FALLING_DURATION)
        const currentOpacity = snow.opacity * (1 - fadeProgress * 0.5) // Fade out gradually

        // Draw the falling snow
        if (snow.y < height && currentOpacity > 0) {
          ctx.beginPath()
          ctx.arc(snow.x, snow.y, snow.r, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${currentOpacity.toFixed(2)})`
          ctx.fill()
          return true
        }
        return false
      })
    }

    const shakeOffSnow = () => {
      const cards = getCardElements()
      cards.forEach((card, index) => {
        const cardId = `card-${index}`
        const cardSnow = getSnowOnCard(cardId)

        // Convert accumulated snow to falling snow
        for (const snow of cardSnow) {
          fallingSnowRef.current.push({
            x: snow.x,
            y: snow.y,
            r: snow.r,
            opacity: snow.opacity,
            speedY: 0.8 + Math.random() * 1.5, // Faster fall speed
            drift: 0.1 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2,
            timeLeft: FALLING_DURATION,
          })
        }

        // Shake animation
        card.classList.add('snow-shake')
        setTimeout(() => {
          card.classList.remove('snow-shake')
        }, 400)
      })

      // Clear accumulated snow
      snowOnCardsRef.current.clear()
    }

    const handleActivity = () => {
      const now = Date.now()
      lastActivityRef.current = now

      if (isInactiveRef.current) {
        isInactiveRef.current = false
        shakeOffSnow()
      }

      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current)
      }

      activityTimeoutRef.current = setTimeout(() => {
        isInactiveRef.current = true
      }, INACTIVITY_THRESHOLD)
    }

    // Store in refs for cleanup
    handleActivityRef.current = handleActivity
    
    const handleScroll = () => {
      if (handleActivityRef.current) {
        handleActivityRef.current()
      }
    }
    handleScrollRef.current = handleScroll

    let lastTime = Date.now()

    const render = () => {
      const now = Date.now()
      const deltaTime = now - lastTime
      lastTime = now

      tick += 0.015
      ctx.clearRect(0, 0, width, height)

      // Draw falling flakes
      for (const f of flakes) {
        f.y += f.speedY
        f.x += Math.sin(tick + f.phase) * f.drift

        if (f.y > height + f.r) {
          f.y = -f.r * 2
          f.x = Math.random() * width
        }
        if (f.x > width + f.r) f.x = -f.r
        else if (f.x < -f.r) f.x = width + f.r

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity.toFixed(2)})`
        ctx.fill()
      }

      // Draw snow accumulated on cards
      renderSnowOnCards()

      // Draw falling snow from shaken cards
      renderFallingSnow(deltaTime)

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)
    window.addEventListener('resize', resize)

    // Activity listeners - window for global events
    window.addEventListener('click', handleActivity)
    window.addEventListener('mousemove', handleActivity)
    window.addEventListener('keydown', handleActivity)
    window.addEventListener('touchstart', handleActivity)
    
    // Scroll listener with capture phase to catch all scrolls
    window.addEventListener('scroll', handleScroll, true)

    // Try to find and attach to main content scroll
    const attachMainScrollListener = () => {
      const mainContent = document.querySelector('#main-content')
      if (mainContent) {
        mainContent.addEventListener('scroll', handleScroll, false)
      }
    }
    
    // Try immediately
    attachMainScrollListener()
    
    // Try again after a short delay
    const retryHandle = setTimeout(attachMainScrollListener, 500)

    // Initial activity timeout
    activityTimeoutRef.current = setTimeout(() => {
      isInactiveRef.current = true
    }, INACTIVITY_THRESHOLD)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('click', handleActivity)
      window.removeEventListener('mousemove', handleActivity)
      window.removeEventListener('keydown', handleActivity)
      window.removeEventListener('touchstart', handleActivity)
      window.removeEventListener('scroll', handleScroll, true)
      
      const mainContent = document.querySelector('#main-content')
      if (mainContent && handleScrollRef.current) {
        mainContent.removeEventListener('scroll', handleScrollRef.current, false)
      }
      
      clearTimeout(retryHandle)
      
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current)
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    />
  )
}
