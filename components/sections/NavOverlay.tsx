'use client'

import { useEffect } from 'react'
import { stegaClean } from '@sanity/client/stega'
import { Icons } from '../Icons'

interface NavOverlayProps {
  isOpen: boolean
  onClose: () => void
  navItems: any[]
  activeSection: string
}

export default function NavOverlay({ isOpen, onClose, navItems, activeSection }: NavOverlayProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, cleanId: string) => {
    e.preventDefault()
    // Unlock body scroll immediately before scrolling
    document.body.style.overflow = ''
    onClose()

    // Wait one animation frame for the overlay to start closing, then scroll to target
    requestAnimationFrame(() => {
      const target = document.getElementById(cleanId)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        window.history.replaceState(null, '', `#${cleanId}`)
      }
    })
  }

  return (
    <div className={`
      fixed inset-0 z-100 bg-black transition-all duration-500 ease-in-out
      ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}
    `}>
      {/* Close Button */}
      <button 
        onClick={onClose}
        aria-label="Close menu"
        className="absolute top-6 right-6 p-3 text-white hover:rotate-90 transition-transform duration-300"
      >
        <Icons.X className="w-8 h-8" />
      </button>

      {/* Navigation Links */}
      <nav className="h-full flex flex-col items-center justify-center gap-8">
        {navItems?.map((item, index) => {
          const rawAnchor = stegaClean(item.anchor) || ''
          const cleanId = rawAnchor.replace(/[^a-zA-Z0-9-_]/g, '')
          const finalHref = `#${cleanId}`
          
          const cleanActive = stegaClean(activeSection)?.replace(/[^a-zA-Z0-9-_]/g, '') || ''

          return (
            <a 
              key={item._key || index} 
              href={finalHref} 
              onClick={(e) => handleNavClick(e, cleanId)}
              className={`text-4xl md:text-6xl font-bold transition-all hover:italic cursor-pointer ${
                cleanActive === cleanId ? 'text-blue-500' : 'text-white/40 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          )
        })}
      </nav>
    </div>
  )
}
