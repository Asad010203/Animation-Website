import * as THREE from 'three'

export default function Ground() {
  return (
    <mesh 
      receiveShadow 
      rotation={[-Math.PI / 2, 0, 0]} 
      position={[0, -0.01, 0]}
    >
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial 
        color="#0a0a0f"
        metalness={0.3}
        roughness={0.8}
      />
    </mesh>
  )
}
