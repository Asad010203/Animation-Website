import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

export default function FloatingObjects() {
  return (
    <group>
      {/* Floating geometric objects around the scene */}
      {Array.from({ length: 20 }).map((_, i) => (
        <FloatingObject key={i} index={i} />
      ))}
      
      {/* Larger decorative structures */}
      <DecorativeStructure position={[40, 0, 40]} />
      <DecorativeStructure position={[-40, 0, -40]} />
      <DecorativeStructure position={[40, 0, -40]} />
      <DecorativeStructure position={[-40, 0, 40]} />
    </group>
  )
}

function FloatingObject({ index }) {
  const meshRef = useRef()
  
  const config = useMemo(() => {
    const angle = (index / 20) * Math.PI * 2
    const radius = 25 + Math.random() * 30
    return {
      position: [
        Math.cos(angle) * radius,
        5 + Math.random() * 15,
        Math.sin(angle) * radius
      ],
      geometry: ['box', 'octahedron', 'tetrahedron', 'icosahedron'][Math.floor(Math.random() * 4)],
      color: ['#00d4ff', '#7b2cbf', '#00ff88', '#ff6b35', '#ff00ff'][Math.floor(Math.random() * 5)],
      scale: 0.3 + Math.random() * 0.7,
      speed: 0.5 + Math.random() * 1.5
    }
  }, [index])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01 * config.speed
      meshRef.current.rotation.y += 0.015 * config.speed
    }
  })

  const geometries = {
    box: <boxGeometry args={[1, 1, 1]} />,
    octahedron: <octahedronGeometry args={[0.6]} />,
    tetrahedron: <tetrahedronGeometry args={[0.7]} />,
    icosahedron: <icosahedronGeometry args={[0.5]} />
  }

  return (
    <Float
      speed={config.speed}
      rotationIntensity={0.5}
      floatIntensity={2}
      position={config.position}
    >
      <mesh ref={meshRef} scale={config.scale} castShadow>
        {geometries[config.geometry]}
        <meshStandardMaterial 
          color={config.color}
          emissive={config.color}
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.8}
        />
      </mesh>
    </Float>
  )
}

function DecorativeStructure({ position }) {
  const groupRef = useRef()
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Base */}
      <mesh receiveShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[3, 4, 1, 6]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Tower */}
      <mesh castShadow position={[0, 6, 0]}>
        <cylinderGeometry args={[0.5, 2, 10, 6]} />
        <meshStandardMaterial 
          color="#0a0a0f"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Glowing top */}
      <mesh position={[0, 12, 0]}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial 
          color="#00d4ff"
          emissive="#00d4ff"
          emissiveIntensity={1}
        />
      </mesh>
      <pointLight position={[0, 12, 0]} color="#00d4ff" intensity={1} distance={15} />

      {/* Floating rings */}
      {[0, 1, 2].map((i) => (
        <mesh 
          key={i}
          position={[0, 4 + i * 2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[2 + i * 0.5, 0.1, 8, 24]} />
          <meshStandardMaterial 
            color="#7b2cbf"
            emissive="#7b2cbf"
            emissiveIntensity={0.3}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  )
}
