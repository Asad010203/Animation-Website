import { useRef, useEffect, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { 
  Environment, 
  Stars, 
  Float,
  OrbitControls
} from '@react-three/drei'
import * as THREE from 'three'

import Ground from './World/Ground'
import AutoVehicle from './Vehicle/AutoVehicle'
import CameraController from './Camera/CameraController'
import GridFloor from './World/GridFloor'
import Roads from './World/Roads'
import { useStore } from '../store/useStore'

// Lazy load complex components
import { lazy } from 'react'
const SectionZone = lazy(() => import('./World/SectionZone'))
const FloatingObjects = lazy(() => import('./World/FloatingObjects'))
const DirectionSigns = lazy(() => import('./World/DirectionSigns'))
const Particles = lazy(() => import('./Effects/Particles'))

export default function Experience() {
  const setLoaded = useStore((state) => state.setLoaded)
  const sections = useStore((state) => state.sections)

  // Force loading complete after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoaded()
    }, 100)
    return () => clearTimeout(timer)
  }, [setLoaded])

  return (
    <>
      {/* Environment & Lighting */}
      <color attach="background" args={['#0a0a0f']} />
      <fog attach="fog" args={['#0a0a0f', 80, 200]} />
      
      {/* Ambient lighting */}
      <ambientLight intensity={0.5} />
      
      {/* Main directional light */}
      <directionalLight
        position={[50, 50, 25]}
        intensity={1.5}
        castShadow
      />

      {/* Colored accent lights */}
      <pointLight position={[30, 10, 0]} color="#7b2cbf" intensity={2} distance={40} />
      <pointLight position={[-30, 10, 0]} color="#00d4ff" intensity={2} distance={40} />
      <pointLight position={[0, 10, 30]} color="#00ff88" intensity={2} distance={40} />
      <pointLight position={[0, 10, -30]} color="#ff6b35" intensity={2} distance={40} />

      {/* Stars background */}
      <Stars 
        radius={100} 
        depth={50} 
        count={3000} 
        factor={4} 
        saturation={0} 
        fade 
        speed={0.5}
      />

      {/* Environment map for reflections */}
      <Environment preset="night" />

      {/* Ground */}
      <Ground />
      <GridFloor />

      {/* Roads connecting zones */}
      <Roads />

      {/* Direction signs pointing to zones */}
      <Suspense fallback={null}>
        <DirectionSigns />
      </Suspense>

      {/* Floating decorative objects */}
      <Suspense fallback={null}>
        <FloatingObjects />
      </Suspense>

      {/* Section Zones - Drive through these! */}
      <Suspense fallback={null}>
        {sections.map((section) => (
          <SectionZone key={section.id} section={section} />
        ))}
      </Suspense>

      {/* Particles effect */}
      <Suspense fallback={null}>
        <Particles count={300} />
      </Suspense>

      {/* Auto Vehicle - Click navigation buttons to travel! */}
      <AutoVehicle />

      {/* Spotlight on vehicle */}
      <spotLight
        position={[0, 20, 0]}
        angle={0.5}
        penumbra={0.5}
        intensity={1}
        color="#ffffff"
        castShadow
      />

      {/* Camera follows the vehicle */}
      <CameraController />
    </>
  )
}
