'use client'

import { m, LazyMotion, domAnimation } from 'framer-motion'
import { urlFor } from '@/sanity/lib/image'
import { useRef, useEffect, useState, useCallback } from 'react'

export default function Services({ data }: { data: any }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const scrollPosRef = useRef(0) // Accumulates fractional pixels so 60fps drift doesn't round to 0
  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [manualOverride, setManualOverride] = useState(false)
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const servicesList = data?.services || []
  const isAnimating = isHovered && !manualOverride && servicesList.length > 1

  // Temporarily override hover-drift whenever the user clicks navigation or scrolls manually
  const triggerManualOverride = useCallback((delayMs = 2500) => {
    setManualOverride(true)
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current)
    resumeTimeoutRef.current = setTimeout(() => {
      if (trackRef.current) {
        scrollPosRef.current = trackRef.current.scrollLeft
      }
      setManualOverride(false)
    }, delayMs)
  }, [])

  // Track which slide is closest to the left edge for active dot & button states
  const handleScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return

    // Keep fractional accumulator synced if user scrolled manually
    if (!isAnimating) {
      scrollPosRef.current = el.scrollLeft
    }

    const children = Array.from(el.children) as HTMLElement[]
    if (!children.length) return

    let closestIndex = 0
    let minDistance = Infinity
    const containerLeft = el.getBoundingClientRect().left

    children.forEach((child, idx) => {
      const distance = Math.abs(child.getBoundingClientRect().left - containerLeft)
      if (distance < minDistance) {
        minDistance = distance
        closestIndex = idx
      }
    })
    setActiveIndex(closestIndex)
  }, [isAnimating])

  // Smoothly jump to a specific slide (overrides hover-drift)
  const scrollToSlide = useCallback(
    (index: number) => {
      const el = trackRef.current
      if (!el) return
      const clamped = Math.max(0, Math.min(index, servicesList.length - 1))
      const target = el.children[clamped] as HTMLElement | undefined
      if (!target) return

      triggerManualOverride(3000)
      el.scrollTo({
        left: target.offsetLeft - el.offsetLeft,
        behavior: 'smooth',
      })
      setActiveIndex(clamped)
    },
    [servicesList.length, triggerManualOverride]
  )

  // Slow continuous drift active ONLY while cursor is on the slides
  useEffect(() => {
    if (!isAnimating) return

    if (trackRef.current) {
      scrollPosRef.current = trackRef.current.scrollLeft
    }

    let animationFrameId: number
    let lastTime = performance.now()
    const speedPxPerSec = 45

    const step = (now: number) => {
      const el = trackRef.current
      if (el) {
        const dt = Math.min((now - lastTime) / 1000, 0.1) // Cap dt in case tab was inactive
        lastTime = now

        const maxScroll = el.scrollWidth - el.clientWidth
        if (maxScroll > 0) {
          if (scrollPosRef.current >= maxScroll - 2) {
            scrollPosRef.current = 0
            el.scrollTo({ left: 0, behavior: 'smooth' })
            triggerManualOverride(1800)
            return
          } else {
            scrollPosRef.current += speedPxPerSec * dt
            el.scrollLeft = scrollPosRef.current
          }
        }
      }
      animationFrameId = requestAnimationFrame(step)
    }

    animationFrameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(animationFrameId)
  }, [isAnimating, triggerManualOverride])

  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current)
    }
  }, [])

  if (!servicesList || servicesList.length === 0) return null

  return (
    <LazyMotion features={domAnimation}>
      <section
        id="services"
        className="py-20 bg-slate-50 dark:bg-zinc-950 overflow-hidden"
      >
        {/* Section Header */}
        <div className="container mx-auto px-4 md:px-8 mb-10">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
            {data?.title || 'Services'}
          </h2>
          <p className="text-gray-600 dark:text-zinc-400 mt-2">
            Hover over the slides, use the arrows, or swipe to explore my offerings
          </p>
        </div>

        {/* Standard div wrapper for reliable hover detection */}
        <div
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseMove={() => {
            if (!isHovered) setIsHovered(true)
          }}
          onMouseLeave={() => {
            setIsHovered(false)
            setManualOverride(false)
          }}
        >
          <m.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            {/* Left Edge Overlay Button */}
            {servicesList.length > 1 && (
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous slide"
                className="
                  absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20
                  w-11 h-11 md:w-12 md:h-12 rounded-full
                  bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md
                  border border-gray-200/80 dark:border-zinc-700/80
                  text-gray-900 dark:text-white shadow-lg
                  flex items-center justify-center
                  hover:scale-105 hover:bg-white dark:hover:bg-zinc-800
                  disabled:opacity-0 disabled:pointer-events-none
                  transition-all duration-200
                "
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}

            {/* Right Edge Overlay Button */}
            {servicesList.length > 1 && (
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex === servicesList.length - 1}
                aria-label="Next slide"
                className="
                  absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20
                  w-11 h-11 md:w-12 md:h-12 rounded-full
                  bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md
                  border border-gray-200/80 dark:border-zinc-700/80
                  text-gray-900 dark:text-white shadow-lg
                  flex items-center justify-center
                  hover:scale-105 hover:bg-white dark:hover:bg-zinc-800
                  disabled:opacity-0 disabled:pointer-events-none
                  transition-all duration-200
                "
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}

            {/* Scrollable Track */}
            <div
              ref={trackRef}
              onScroll={handleScroll}
              onTouchStart={() => triggerManualOverride(4000)}
              onWheel={() => triggerManualOverride(3000)}
              className={`
                flex gap-6 md:gap-8 px-4 md:px-10 overflow-x-auto
                [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
                ${!isAnimating ? 'snap-x snap-mandatory' : ''}
              `}
            >
              {servicesList.map((service: any, index: number) => {
                const isImageOnly =
                  service.layout === 'imageOnly' ||
                  (!service.serviceName?.trim() && !service.description?.trim())

                return (
                  <div
                    key={service._id || index}
                    className={`
                      snap-start shrink-0 relative overflow-hidden
                      w-[84vw] sm:w-[64vw] md:w-[46vw] lg:w-[36vw] max-w-[34rem]
                      h-[31rem] md:h-[34rem]
                      rounded-3xl shadow-xl flex flex-col justify-between
                      border border-gray-100 dark:border-zinc-800
                      ${isImageOnly ? 'bg-zinc-900' : 'bg-white dark:bg-zinc-900 p-7 md:p-8'}
                    `}
                  >
                    {isImageOnly ? (
                      /* --- FULL-BLEED IMAGE SLIDE --- */
                      <>
                        {service.image && (
                          <img
                            src={urlFor(service.image).width(1000).height(1100).auto('format').url()}
                            alt={service.image?.alt || `Service slide ${index + 1}`}
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                            loading="lazy"
                          />
                        )}

                        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

                        <div className="relative z-10 mt-auto p-7 md:p-8">
                          <span className="text-sm font-semibold tracking-wider uppercase text-white/90">
                            Slide {index + 1} / {servicesList.length}
                          </span>
                        </div>
                      </>
                    ) : (
                      /* --- STANDARD TEXT + IMAGE CARD --- */
                      <>
                        <div>
                          <div className="w-full h-48 md:h-56 rounded-2xl overflow-hidden mb-5 bg-gray-200 dark:bg-zinc-800">
                            {service.image && (
                              <img
                                src={urlFor(service.image).width(900).height(600).auto('format').url()}
                                alt={service.serviceName || 'Service'}
                                className="w-full h-full object-cover pointer-events-none"
                                loading="lazy"
                              />
                            )}
                          </div>
                          {service.serviceName && (
                            <h3 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-zinc-100">
                              {service.serviceName}
                            </h3>
                          )}
                          {service.description && (
                            <p className="text-gray-600 dark:text-zinc-400 mt-3 text-sm md:text-base leading-relaxed line-clamp-4">
                              {service.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 pt-5 border-t border-gray-100 dark:border-zinc-800">
                          <span className="text-sm font-semibold tracking-wider uppercase text-blue-600 dark:text-blue-400">
                            Slide {index + 1} / {servicesList.length}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </m.div>
        </div>

        {/* Bottom Pagination Dots */}
        {servicesList.length > 1 && (
          <div className="container mx-auto px-4 md:px-8 mt-8 flex items-center justify-center gap-2.5">
            {servicesList.map((service: any, index: number) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={service._id || index}
                  type="button"
                  onClick={() => scrollToSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-8 bg-blue-600 dark:bg-blue-400'
                      : 'w-2.5 bg-gray-300 dark:bg-zinc-700 hover:bg-gray-400 dark:hover:bg-zinc-600'
                  }`}
                />
              )
            })}
          </div>
        )}
      </section>
    </LazyMotion>
  )
}