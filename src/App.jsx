import { Suspense, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import Experience from './components/Experience'
import LoadingScreen from './components/UI/LoadingScreen'
import UIOverlay from './components/UI/UIOverlay'
import { useStore } from './store/useStore'

export default function App() {
  const isLoading = useStore((state) => state.isLoading)
  const [showInstructions, setShowInstructions] = useState(true)

  useEffect(() => {
    // Hide instructions after 10 seconds
    const timer = setTimeout(() => {
      setShowInstructions(false)
    }, 15000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      {/* Loading Screen */}
      <LoadingScreen />

      {/* UI Overlay */}
      <UIOverlay showInstructions={showInstructions && !isLoading} />

      {/* 3D Canvas */}
      <div className="canvas-container">
        <Canvas
          shadows
          camera={{ 
            position: [15, 15, 15], 
            fov: 50,
            near: 0.1,
            far: 1000
          }}
          gl={{ 
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance'
          }}
          dpr={[1, 2]}
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </div>
    </>
  )
}
