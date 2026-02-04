import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function GridFloor() {
  const gridRef = useRef()
  
  // Create grid lines
  const gridSize = 150
  const gridDivisions = 75
  
  return (
    <group>
      {/* Main grid */}
      <gridHelper 
        ref={gridRef}
        args={[gridSize, gridDivisions, '#00d4ff', '#1a1a2e']} 
        position={[0, 0.01, 0]}
      />
      
      {/* Outer glow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[70, 75, 64]} />
        <meshBasicMaterial 
          color="#00d4ff" 
          transparent 
          opacity={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Center platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.5}
          roughness={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Center glow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[7.5, 8, 32]} />
        <meshBasicMaterial 
          color="#00d4ff" 
          transparent 
          opacity={0.5}
        />
      </mesh>
    </group>
  )
}
