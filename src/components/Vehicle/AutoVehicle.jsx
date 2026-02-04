import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'
import ExitRobot from './ExitRobot'

export default function AutoVehicle() {
  const groupRef = useRef()
  const meshRef = useRef()
  
  const targetDestination = useStore((state) => state.targetDestination)
  const isNavigating = useStore((state) => state.isNavigating)
  const setArrived = useStore((state) => state.setArrived)
  const setVehiclePosition = useStore((state) => state.setVehiclePosition)
  const showInfoPanel = useStore((state) => state.showInfoPanel)
  const setRobotExited = useStore((state) => state.setRobotExited)
  const hasArrived = useStore((state) => state.hasArrived)
  const robotOutside = useStore((state) => state.robotOutside)
  const sections = useStore((state) => state.sections)
  
  // Get home section for initial display
  const homeSection = sections.find(s => s.id === 'home')
  
  // Vehicle state
  const position = useRef(new THREE.Vector3(0, 0.5, 0))
  const rotation = useRef(0)
  const velocity = useRef(0)
  
  // Animation refs
  const wheelRefs = useRef([])
  const wheelRotation = useRef(0)
  
  // Movement parameters
  const maxSpeed = 0.3
  const acceleration = 0.01
  const turnSpeed = 0.03
  const arrivalDistance = 8

  useFrame((state, delta) => {
    if (!groupRef.current) return
    
    if (isNavigating && targetDestination) {
      // Calculate direction to target
      const targetPos = new THREE.Vector3(
        targetDestination.position[0],
        0,
        targetDestination.position[2]
      )
      const currentPos = new THREE.Vector3(position.current.x, 0, position.current.z)
      const direction = targetPos.clone().sub(currentPos)
      const distance = direction.length()
      
      // Check if arrived
      if (distance < arrivalDistance) {
        velocity.current *= 0.9
        if (velocity.current < 0.01) {
          velocity.current = 0
          setArrived()
          // Trigger robot exit after arrival
          setTimeout(() => {
            setRobotExited(true)
            // Show info panel after robot exits
            setTimeout(() => {
              showInfoPanel(targetDestination)
            }, 2000)
          }, 500)
        }
      } else {
        // Calculate target angle
        const targetAngle = Math.atan2(direction.x, direction.z)
        
        // Smoothly rotate towards target
        let angleDiff = targetAngle - rotation.current
        
        // Normalize angle difference
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2
        
        // Turn towards target
        if (Math.abs(angleDiff) > 0.05) {
          rotation.current += Math.sign(angleDiff) * Math.min(turnSpeed, Math.abs(angleDiff))
        }
        
        // Accelerate
        velocity.current = Math.min(velocity.current + acceleration, maxSpeed)
      }
      
      // Apply movement
      const moveDirection = new THREE.Vector3(
        Math.sin(rotation.current),
        0,
        Math.cos(rotation.current)
      )
      position.current.add(moveDirection.multiplyScalar(velocity.current))
      
      // Animate wheels
      wheelRotation.current += velocity.current * 5
      wheelRefs.current.forEach((wheel) => {
        if (wheel) wheel.rotation.x = wheelRotation.current
      })
    }
    
    // Update group position and rotation
    groupRef.current.position.copy(position.current)
    groupRef.current.rotation.y = rotation.current
    
    // Slight tilt based on velocity
    if (meshRef.current) {
      meshRef.current.rotation.x = -velocity.current * 0.1
    }
    
    // Update store
    setVehiclePosition([position.current.x, position.current.y, position.current.z])
  })

  return (
    <group ref={groupRef} position={[0, 0.5, 0]}>
      <group ref={meshRef}>
        {/* Robot Vehicle Body */}
        <RobotVehicle wheelRefs={wheelRefs} />
        
        {/* Glowing beacon on top */}
        <mesh position={[0, 1.3, -0.5]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial 
            color="#00d4ff" 
            emissive="#00d4ff" 
            emissiveIntensity={2}
          />
        </mesh>
        <pointLight position={[0, 1.3, -0.5]} color="#00d4ff" intensity={1} distance={10} />
      </group>
      
      {/* Exit Robot - appears when car arrives or at start */}
      {(hasArrived || robotOutside) && (
        <ExitRobot 
          initialSection={!targetDestination ? homeSection : targetDestination} 
          startOutside={robotOutside && !targetDestination}
        />
      )}
    </group>
  )
}

function RobotVehicle({ wheelRefs }) {
  return (
    <group>
      {/* Main body - futuristic robot chassis */}
      <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
        <boxGeometry args={[1.4, 0.5, 2.2]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          metalness={0.8} 
          roughness={0.2}
        />
      </mesh>

      {/* Top cabin */}
      <mesh castShadow position={[0, 0.7, -0.2]}>
        <boxGeometry args={[1, 0.4, 1]} />
        <meshStandardMaterial 
          color="#0a0a0f" 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* Windshield */}
      <mesh position={[0, 0.7, 0.35]}>
        <boxGeometry args={[0.9, 0.35, 0.05]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          metalness={0.5} 
          roughness={0}
          transparent
          opacity={0.6}
          emissive="#00d4ff"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Side windows */}
      <mesh position={[0.51, 0.7, -0.2]}>
        <boxGeometry args={[0.05, 0.3, 0.8]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          transparent
          opacity={0.4}
          emissive="#00d4ff"
          emissiveIntensity={0.3}
        />
      </mesh>
      <mesh position={[-0.51, 0.7, -0.2]}>
        <boxGeometry args={[0.05, 0.3, 0.8]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          transparent
          opacity={0.4}
          emissive="#00d4ff"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Front lights */}
      <mesh position={[0.5, 0.3, 1.1]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          emissive="#00d4ff" 
          emissiveIntensity={2}
        />
      </mesh>
      <mesh position={[-0.5, 0.3, 1.1]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          emissive="#00d4ff" 
          emissiveIntensity={2}
        />
      </mesh>
      <pointLight position={[0, 0.3, 1.5]} color="#00d4ff" intensity={1} distance={15} />

      {/* Rear lights */}
      <mesh position={[0.5, 0.3, -1.1]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial 
          color="#ff3366" 
          emissive="#ff3366" 
          emissiveIntensity={2}
        />
      </mesh>
      <mesh position={[-0.5, 0.3, -1.1]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial 
          color="#ff3366" 
          emissive="#ff3366" 
          emissiveIntensity={2}
        />
      </mesh>

      {/* Accent strips */}
      <mesh position={[0.71, 0.3, 0]}>
        <boxGeometry args={[0.02, 0.15, 2]} />
        <meshStandardMaterial 
          color="#7b2cbf" 
          emissive="#7b2cbf" 
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[-0.71, 0.3, 0]}>
        <boxGeometry args={[0.02, 0.15, 2]} />
        <meshStandardMaterial 
          color="#7b2cbf" 
          emissive="#7b2cbf" 
          emissiveIntensity={1}
        />
      </mesh>

      {/* Wheels */}
      {[
        [0.6, 0, 0.8],   // Front right
        [-0.6, 0, 0.8],  // Front left
        [0.6, 0, -0.8],  // Rear right
        [-0.6, 0, -0.8], // Rear left
      ].map((pos, i) => (
        <group key={i} position={pos}>
          <mesh 
            ref={(el) => (wheelRefs.current[i] = el)} 
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.25, 0.25, 0.2, 16]} />
            <meshStandardMaterial 
              color="#222" 
              metalness={0.5} 
              roughness={0.5}
            />
          </mesh>
          {/* Wheel rim */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.15, 0.15, 0.21, 8]} />
            <meshStandardMaterial 
              color="#00d4ff" 
              metalness={0.9} 
              roughness={0.1}
              emissive="#00d4ff"
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Undercar glow */}
      <pointLight position={[0, 0, 0]} color="#7b2cbf" intensity={0.5} distance={3} />
    </group>
  )
}
