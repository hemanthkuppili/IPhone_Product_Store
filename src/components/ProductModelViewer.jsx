import '@google/model-viewer'
import { useRef, useState, useEffect } from 'react'
import { Maximize, RotateCcw, Camera, AlertCircle } from 'lucide-react'

export function modelPathFor(product, color) {
  // Only iPhone 18 Pro models have GLB files available
  if (!product?.id?.startsWith('iphone-18')) return ''

  // Normalize color name (remove spaces)
  const finish = String(color || 'Burgundy').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const modelId = product.id === 'iphone-18-pro-max' ? 'iphone-18-pro-max' : 'iphone-18-pro'
  return `/models/${modelId}-${finish}.glb`
}

export default function ProductModelViewer({ src, poster, name }) {
  const viewer = useRef(null)
  const [orbit, setOrbit] = useState('0deg 75deg 2.4m')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const changeOrbit = (next) => {
    setOrbit(next)
    if (viewer.current) viewer.current.cameraOrbit = next
  }

  const handleModelLoad = () => {
    setLoading(false)
    setError(false)
  }

  const handleModelError = () => {
    setLoading(false)
    setError(true)
  }

  // Reset orbit when model changes
  useEffect(() => {
    setLoading(true)
    setError(false)
    if (viewer.current) {
      viewer.current.cameraOrbit = '0deg 75deg 2.4m'
      viewer.current.resetTurntableRotation()
    }
  }, [src])

  if (!src) {
    return (
      <div className="model-viewer-shell model-placeholder">
        <div className="model-placeholder-content">
          <Camera size={48} className="model-placeholder-icon" />
          <p className="model-placeholder-text">3D Model Preview</p>
          <p className="model-placeholder-info">Available for iPhone 18 Pro series</p>
        </div>
      </div>
    )
  }

  return (
    <div className="model-viewer-shell">
      {loading && (
        <div className="model-loading-overlay">
          <div className="model-loading-spinner" />
        </div>
      )}

      {error && (
        <div className="model-error-overlay">
          <AlertCircle size={32} className="model-error-icon" />
          <p className="model-error-text">Model unavailable</p>
          <p className="model-error-subtext">Showing standard product image</p>
        </div>
      )}

      <model-viewer
        ref={viewer}
        src={src}
        poster={poster}
        alt={`${name} interactive 3D product model`}
        camera-controls
        auto-rotate
        shadow-intensity="1"
        exposure="1"
        camera-orbit={orbit}
        interaction-prompt="none"
        ar-modes="scene-viewer quick-look"
        ar
        initial-interaction="rotate"
        loading-indicator={null}
        style={{ opacity: loading || error ? 0 : 1 }}
        onLoad={handleModelLoad}
        onError={handleModelError}
      />

      <div className="model-view-controls" aria-label="3D model views">
        <button
          onClick={() => changeOrbit('0deg 75deg 2.4m')}
          className="model-control-btn"
          aria-label="Front view"
          title="Front view"
        >
          Front
        </button>
        <button
          onClick={() => changeOrbit('180deg 75deg 2.4m')}
          className="model-control-btn"
          aria-label="Back view"
          title="Back view"
        >
          Back
        </button>
        <button
          onClick={() => changeOrbit('25deg 48deg 1.15m')}
          className="model-control-btn"
          aria-label="Camera view"
          title="Camera/close-up view"
        >
          Camera
        </button>
        <button
          onClick={() => {
            changeOrbit('0deg 75deg 2.4m')
            viewer.current?.resetTurntableRotation()
          }}
          className="model-control-btn"
          aria-label="Reset model view"
          title="Reset view"
        >
          <RotateCcw size={15} />
        </button>
        <button
          onClick={() => viewer.current?.requestFullscreen?.()}
          className="model-control-btn"
          aria-label="Fullscreen model"
          title="Fullscreen"
        >
          <Maximize size={15} />
        </button>
      </div>
    </div>
  )
}