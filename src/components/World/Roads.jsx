import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'

export default function Roads() {
  const sections = useStore((state) => state.sections)
  
  // Create roads from center to each zone
  const roads = sections.filter(s => s.id !== 'home').map(section => ({
    start: [0, 0, 0],
    end: section.position,
    color: section.color
  }))

  return (
    <group>
      {/* Roads to each zone */}
      {roads.map((road, i) => (
        <Road key={i} start={road.start} end={road.end} color={road.color} />
      ))}
      
      {/* Circular road connecting zones */}
      <CircularRoad radius={30} />
    </group>
  )
}

function Road({ start, end, color }) {
  const direction = new THREE.Vector3(
    end[0] - start[0],
    0,
    end[2] - start[2]
  )
  const length = direction.length()
  const angle = Math.atan2(direction.x, direction.z)
  
  const midPoint = [
    (start[0] + end[0]) / 2,
    0.02,
    (start[2] + end[2]) / 2
  ]

  return (
    <group position={midPoint} rotation={[0, angle, 0]}>
      {/* Main road surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4, length]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>
      
      {/* Road edge glow left */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0.01, 0]}>
        <planeGeometry args={[0.15, length]} />
        <meshStandardMaterial 
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Road edge glow right */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.01, 0]}>
        <planeGeometry args={[0.15, length]} />
        <meshStandardMaterial 
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Center dashed line */}
      <RoadDashes length={length} color={color} />
    </group>
  )
}

function RoadDashes({ length, color }) {
  const dashCount = Math.floor(length / 3)
  const dashes = []
  
  for (let i = 0; i < dashCount; i++) {
    const z = (i - dashCount / 2) * 3 + 1.5
    dashes.push(
      <mesh 
        key={i} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0.02, z]}
      >
        <planeGeometry args={[0.2, 1.5]} />
        <meshStandardMaterial 
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.6}
        />
      </mesh>
    )
  }
  
  return <group>{dashes}</group>
}

function CircularRoad({ radius }) {
  const segments = 64
  const roadWidth = 4
  
  return (
    <group position={[0, 0.02, 0]}>
      {/* Outer ring road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - roadWidth/2, radius + roadWidth/2, segments]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.3}
          roughness={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Inner edge glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[radius - roadWidth/2 - 0.1, radius - roadWidth/2, segments]} />
        <meshStandardMaterial 
          color="#7b2cbf"
          emissive="#7b2cbf"
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Outer edge glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[radius + roadWidth/2, radius + roadWidth/2 + 0.1, segments]} />
        <meshStandardMaterial 
          color="#00d4ff"
          emissive="#00d4ff"
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
