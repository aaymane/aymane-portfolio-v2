'use client'
import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dot  = dotRef.current!
    const ring = ringRef.current!
    const onMove = (e: MouseEvent) => {
      dot.style.left  = e.clientX + 'px'
      dot.style.top   = e.clientY + 'px'
      ring.style.left = e.clientX + 'px'
      ring.style.top  = e.clientY + 'px'
    }

    const onEnter = () => ring.classList.add('hover')
    const onLeave = () => ring.classList.remove('hover')

    document.addEventListener('mousemove', onMove)
    document.querySelectorAll('a,button,.work-item').forEach(el => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })

    return () => {
      document.removeEventListener('mousemove', onMove)
    }
  }, [])

  return (
    <>
      <div ref={dotRef}  className="cursor cursor-dot"  style={{ position:'fixed', pointerEvents:'none', zIndex:9999, mixBlendMode:'difference' }} />
      <div ref={ringRef} className="cursor cursor-ring" style={{ position:'fixed', pointerEvents:'none', zIndex:9998, mixBlendMode:'difference' }} />
    </>
  )
}
