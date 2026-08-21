'use client'

import { useEffect, useState } from 'react'
import { CameraIcon } from '@/components/PassportChrome'

type Props = {
  images: string[]
  resetKey: string
}

export default function PhotoCarousel({ images, resetKey }: Props) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
  }, [resetKey])

  if (images.length === 0) {
    return (
      <div className="photo-frame">
        <div className="photo-placeholder">
          <CameraIcon />
          <span>No photos yet</span>
        </div>
      </div>
    )
  }

  const safeIndex = Math.min(index, images.length - 1)

  return (
    <div className="photo-frame photo-carousel">
      <img src={images[safeIndex]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      {images.length > 1 && (
        <>
          <button
            className="carousel-arrow carousel-arrow-prev"
            aria-label="Previous photo"
            onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
          >
            ‹
          </button>
          <button
            className="carousel-arrow carousel-arrow-next"
            aria-label="Next photo"
            onClick={() => setIndex((i) => (i + 1) % images.length)}
          >
            ›
          </button>
          <div className="carousel-dots">
            {images.map((_, i) => (
              <span key={i} className={`carousel-dot ${i === safeIndex ? 'carousel-dot-active' : ''}`} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
