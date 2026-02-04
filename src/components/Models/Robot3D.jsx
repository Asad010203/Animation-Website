import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

// Interactive 3D Robot that follows the player and reacts
export default function Robot3D({ position = [0, 0, 0], scale = 1, color = '#00d4ff' }) {
  const groupRef = useRef()
  const headRef = useRef()
  const eyeLeftRef = useRef()
  const eyeRightRef = useRef()
  const antennaRef = useRef()
  const armLeftRef = useRef()
  const armRightRef = useRef()
  
  useFrame((state) => {
    if (!groupRef.current) return
    
    const time = state.clock.elapsedTime
    
    // Idle animation - gentle bobbing
    groupRef.current.position.y = position[1] + Math.sin(time * 2) * 0.1
    
    // Head look around
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(time * 0.5) * 0.3
      headRef.current.rotation.x = Math.sin(time * 0.7) * 0.1
    }
    
    // Eye glow pulse
    const eyeIntensity = 1 + Math.sin(time * 3) * 0.3
    if (eyeLeftRef.current) {
      eyeLeftRef.current.material.emissiveIntensity = eyeIntensity
    }
    if (eyeRightRef.current) {
      eyeRightRef.current.material.emissiveIntensity = eyeIntensity
    }
    
    // Antenna wobble
    if (antennaRef.current) {
      antennaRef.current.rotation.z = Math.sin(time * 4) * 0.1
    }
    
    // Arm wave animation
    if (armLeftRef.current) {
      armLeftRef.current.rotation.x = Math.sin(time * 1.5) * 0.3
    }
    if (armRightRef.current) {
      armRightRef.current.rotation.x = Math.sin(time * 1.5 + Math.PI) * 0.3
    }
  })

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group ref={groupRef} position={position} scale={scale}>
        {/* Body */}
        <mesh castShadow position={[0, 0.8, 0]}>
          <capsuleGeometry args={[0.4, 0.8, 8, 16]} />
          <meshStandardMaterial 
            color="#1a1a2e"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        
        {/* Body accent lines */}
        <mesh position={[0, 0.8, 0.41]}>
          <boxGeometry args={[0.6, 0.1, 0.02]} />
          <meshStandardMaterial 
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
        
        {/* Chest core */}
        <mesh position={[0, 0.9, 0.35]}>
          <circleGeometry args={[0.15, 16]} />
          <meshStandardMaterial 
            color={color}
            emissive={color}
            emissiveIntensity={1}
            transparent
            opacity={0.8}
          />
        </mesh>
        <pointLight position={[0, 0.9, 0.5]} color={color} intensity={0.5} distance={3} />
        
        {/* Head */}
        <group ref={headRef} position={[0, 1.6, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.5, 0.4, 0.4]} />
            <meshStandardMaterial 
              color="#0a0a0f"
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
          
          {/* Face plate */}
          <mesh position={[0, 0, 0.21]}>
            <boxGeometry args={[0.45, 0.35, 0.02]} />
            <meshStandardMaterial 
              color="#1a1a2e"
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          
          {/* Eyes */}
          <mesh ref={eyeLeftRef} position={[-0.12, 0.05, 0.22]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial 
              color={color}
              emissive={color}
              emissiveIntensity={1}
            />
          </mesh>
          <mesh ref={eyeRightRef} position={[0.12, 0.05, 0.22]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial 
              color={color}
              emissive={color}
              emissiveIntensity={1}
            />
          </mesh>
          
          {/* Mouth/speaker grille */}
          {[-0.08, -0.02, 0.04].map((x, i) => (
            <mesh key={i} position={[x, -0.1, 0.22]}>
              <boxGeometry args={[0.04, 0.02, 0.01]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          ))}
          
          {/* Antenna */}
          <group ref={antennaRef} position={[0, 0.3, 0]}>
            <mesh>
              <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
              <meshStandardMaterial color="#666" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial 
                color="#ff3366"
                emissive="#ff3366"
                emissiveIntensity={1 + Math.sin(Date.now() * 0.01) * 0.5}
              />
            </mesh>
          </group>
          
          {/* Ear sensors */}
          <mesh position={[-0.28, 0, 0]}>
            <boxGeometry args={[0.06, 0.15, 0.1]} />
            <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
          </mesh>
          <mesh position={[0.28, 0, 0]}>
            <boxGeometry args={[0.06, 0.15, 0.1]} />
            <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
          </mesh>
        </group>
        
        {/* Arms */}
        <group ref={armLeftRef} position={[-0.55, 1, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.08, 0.5, 8, 8]} />
            <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.35, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial 
              color={color}
              emissive={color}
              emissiveIntensity={0.3}
              metalness={0.8}
            />
          </mesh>
        </group>
        
        <group ref={armRightRef} position={[0.55, 1, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.08, 0.5, 8, 8]} />
            <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.35, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial 
              color={color}
              emissive={color}
              emissiveIntensity={0.3}
              metalness={0.8}
            />
          </mesh>
        </group>
        
        {/* Legs/Base */}
        <mesh castShadow position={[-0.2, 0, 0]}>
          <capsuleGeometry args={[0.1, 0.4, 8, 8]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
        </mesh>
        <mesh castShadow position={[0.2, 0, 0]}>
          <capsuleGeometry args={[0.1, 0.4, 8, 8]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
        </mesh>
        
        {/* Feet */}
        <mesh position={[-0.2, -0.25, 0.05]}>
          <boxGeometry args={[0.15, 0.1, 0.25]} />
          <meshStandardMaterial color="#0a0a0f" metalness={0.9} />
        </mesh>
        <mesh position={[0.2, -0.25, 0.05]}>
          <boxGeometry args={[0.15, 0.1, 0.25]} />
          <meshStandardMaterial color="#0a0a0f" metalness={0.9} />
        </mesh>
        
        {/* Shadow/glow underneath */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.29, 0]}>
          <circleGeometry args={[0.5, 16]} />
          <meshBasicMaterial 
            color={color}
            transparent
            opacity={0.2}
          />
        </mesh>
      </group>
    </Float>
  )
}

// Mini helper robots for decoration
export function MiniBot({ position, color = '#00d4ff', speed = 1 }) {
  const ref = useRef()
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y += 0.02 * speed
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed * 2) * 0.2
    }
  })
  
  return (
    <group ref={ref} position={position}>
      <mesh castShadow>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      {/* Eye */}
      <mesh position={[0, 0.05, 0.28]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial 
          color={color}
          emissive={color}
          emissiveIntensity={1}
        />
      </mesh>
      <pointLight position={[0, 0, 0.3]} color={color} intensity={0.3} distance={2} />
    </group>
  )
}
