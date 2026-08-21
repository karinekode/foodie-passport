'use client'

import { useEffect, useRef, useState } from 'react'
import { CameraIcon } from '@/components/PassportChrome'

type Props = {
  images: string[]
  resetKey: string
  onRemove?: (index: number) => void
  onAddFiles?: (files: FileList) => void
  uploading?: boolean
}

export default function PhotoCarousel({ images, resetKey, onRemove, onAddFiles, uploading }: Props) {
  const [index, setIndex] = useState(0)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setIndex(0)
  }, [resetKey])

  const editable = !!onRemove || !!onAddFiles
  const safeIndex = images.length > 0 ? Math.min(index, images.length - 1) : 0

  const addButton = onAddFiles && (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) onAddFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <button
        className="carousel-add"
        aria-label="Add photos"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
      >
        {uploading ? '…' : '+'}
      </button>
    </>
  )

  if (images.length === 0) {
    return (
      <div className="photo-frame">
        <div className="photo-placeholder">
          <CameraIcon />
          <span>No photos yet</span>
        </div>
        {onAddFiles && <div className="carousel-edit-bar">{addButton}</div>}
      </div>
    )
  }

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
      {editable && (
        <div className="carousel-edit-bar">
          {onRemove && (
            <button
              className="carousel-remove"
              aria-label="Remove this photo"
              disabled={uploading}
              onClick={() => onRemove(safeIndex)}
            >
              ✕
            </button>
          )}
          {addButton}
        </div>
      )}
    </div>
  )
}
