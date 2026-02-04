import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'

export default function DirectionSigns() {
  const sections = useStore((state) => state.sections)
  
  // Create signs for non-home sections
  const signs = sections.filter(s => s.id !== 'home')

  return (
    <group position={[0, 0, 0]}>
      {signs.map((section, i) => (
        <DirectionSign 
          key={section.id} 
          section={section}
          index={i}
        />
      ))}
    </group>
  )
}

function DirectionSign({ section, index }) {
  const groupRef = useRef()
  const arrowRef = useRef()
  
  // Calculate direction and position for sign
  const direction = new THREE.Vector3(...section.position).normalize()
  const signDistance = 8 // Distance from center
  const signPosition = direction.multiplyScalar(signDistance)
  signPosition.y = 3
  
  // Calculate rotation to face outward (towards the destination)
  const angle = Math.atan2(section.position[0], section.position[2])
  
  useFrame((state) => {
    if (arrowRef.current) {
      // Pulse animation
      const pulse = Math.sin(state.clock.elapsedTime * 2 + index) * 0.1
      arrowRef.current.scale.setScalar(1 + pulse)
    }
  })

  return (
    <group ref={groupRef} position={[signPosition.x, signPosition.y, signPosition.z]} rotation={[0, angle, 0]}>
      {/* Sign post */}
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 3, 8]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Sign board - main body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.5, 0.8, 0.15]} />
        <meshStandardMaterial 
          color="#0a0a0f"
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
      
      {/* Sign border frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.6, 0.9, 0.12]} />
        <meshStandardMaterial 
          color={section.color}
          emissive={section.color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Front face text - fixed to board */}
      <Text
        position={[0, 0, 0.09]}
        fontSize={0.3}
        color={section.color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {section.name}
      </Text>
      
      {/* Back face text - rotated 180 degrees */}
      <Text
        position={[0, 0, -0.09]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.3}
        color={section.color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {section.name}
      </Text>
      
      {/* Arrow pointing direction - front */}
      <group 
        ref={arrowRef} 
        position={[0, -0.6, 0.1]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.15, 0.4, 3]} />
          <meshStandardMaterial 
            color={section.color}
            emissive={section.color}
            emissiveIntensity={1}
          />
        </mesh>
      </group>
      
      {/* Arrow pointing direction - back */}
      <group 
        position={[0, -0.6, -0.1]}
        rotation={[0, Math.PI, 0]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.15, 0.4, 3]} />
          <meshStandardMaterial 
            color={section.color}
            emissive={section.color}
            emissiveIntensity={1}
          />
        </mesh>
      </group>
      
      {/* Point light for glow effect */}
      <pointLight 
        position={[0, 0, 0]} 
        color={section.color} 
        intensity={0.5} 
        distance={5} 
      />
    </group>
  )
}
