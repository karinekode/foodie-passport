'use client'

import { useId } from 'react'

export function CornerFrame() {
  return (
    <>
      <span className="corner corner-tl" aria-hidden />
      <span className="corner corner-tr" aria-hidden />
      <span className="corner corner-bl" aria-hidden />
      <span className="corner corner-br" aria-hidden />
    </>
  )
}

export function Emblem() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" className="emblem" aria-hidden>
      <circle cx="21" cy="21" r="19" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="21" cy="21" r="13.5" stroke="currentColor" strokeWidth="1" />
      <path d="M21 8 L24.2 19 L21 21.4 L17.8 19 Z" fill="currentColor" />
      <path d="M21 34 L17.8 23 L21 20.6 L24.2 23 Z" fill="currentColor" opacity="0.45" />
      <path d="M8 21 L19 17.8 L21.4 21 L19 24.2 Z" fill="currentColor" opacity="0.7" />
      <path d="M34 21 L23 24.2 L20.6 21 L23 17.8 Z" fill="currentColor" opacity="0.7" />
    </svg>
  )
}

export function ImmigrationStamp({ date }: { date: string }) {
  return (
    <div className="stamp-immigration" aria-hidden>
      <div className="stamp-line stamp-line-lg">Singapore</div>
      <div className="stamp-line">Immigration</div>
      <div className="stamp-line stamp-date" suppressHydrationWarning>
        {date}
      </div>
      <div className="stamp-line">Departed</div>
    </div>
  )
}

export function AirmailMark() {
  return <div className="mark-airmail" aria-hidden />
}

export function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M4 7h16" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7A1.5 1.5 0 0 0 17 20L18 7" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  )
}

export function CameraIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7l1.5-2.5h5L16 7" />
      <circle cx="12" cy="13.5" r="3.4" />
    </svg>
  )
}

export function ClocheIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <path d="M4 15a8 8 0 0 1 16 0" />
      <line x1="2" y1="15" x2="22" y2="15" />
      <line x1="12" y1="7" x2="12" y2="4" />
      <circle cx="12" cy="3" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function VisitedStamp({ label, date }: { label: string; date: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const topPath = `stampTop-${uid}`
  const bottomPath = `stampBottom-${uid}`
  return (
    <svg viewBox="0 0 160 160" className="visa-stamp" aria-hidden>
      <defs>
        <path id={topPath} d="M 22,84 A 58,58 0 1 1 138,84" />
        <path id={bottomPath} d="M 34,108 A 48,48 0 0 0 126,108" />
      </defs>
      <circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="80" cy="80" r="62" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fontSize="13" letterSpacing="3" fill="currentColor">
        <textPath href={`#${topPath}`} startOffset="50%" textAnchor="middle">
          VISITED
        </textPath>
      </text>
      <text x="80" y="87" fontSize="15" fontWeight={700} textAnchor="middle" fill="currentColor">
        {label}
      </text>
      <text fontSize="10" letterSpacing="2" fill="currentColor">
        <textPath href={`#${bottomPath}`} startOffset="50%" textAnchor="middle">
          {date}
        </textPath>
      </text>
    </svg>
  )
}
