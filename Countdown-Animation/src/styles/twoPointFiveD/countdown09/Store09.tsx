import {memo} from 'react';
import {DoubleSide} from 'three';

const PRODUCT_COLORS = ['#b45f45', '#c79a4b', '#5d7f6a', '#4f6f86', '#8b5d78', '#a7a08a', '#6e4d3f'];

const SHELF_PRODUCTS = Array.from({length: 42}, (_, index) => {
  const row = Math.floor(index / 14);
  const col = index % 14;
  return {
    x: 14.18,
    y: 0.72 + row * 0.52,
    z: -1.05 + col * 0.27,
    color: PRODUCT_COLORS[index % PRODUCT_COLORS.length]!,
    height: 0.16 + (index % 3) * 0.03,
  };
});

const StoreShell = memo(() => (
  <group name="store-shell">
    {/* 5 × 5 × 3.2 m 的便利店内部；玻璃面朝西（街道）。 */}
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[12, 0.01, 1]}>
      <planeGeometry args={[5, 5]} />
      <meshStandardMaterial color="#6f675c" roughness={0.72} metalness={0.02} />
    </mesh>
    <mesh position={[12, 3.2, 1]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[5, 5]} />
      <meshStandardMaterial color="#c9c1b2" roughness={0.86} side={DoubleSide} />
    </mesh>
    <mesh position={[14.5, 1.6, 1]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[5, 3.2]} />
      <meshStandardMaterial color="#b9ae9e" roughness={0.88} />
    </mesh>
    <mesh position={[12, 1.6, -1.5]}>
      <planeGeometry args={[5, 3.2]} />
      <meshStandardMaterial color="#8b8174" roughness={0.9} />
    </mesh>
    <mesh position={[12, 1.6, 3.5]}>
      <planeGeometry args={[5, 3.2]} />
      <meshStandardMaterial color="#8b8174" roughness={0.9} />
    </mesh>

    {/* 玻璃立面 + 门框；从街外镜头能看到雨痕和店内暖光。 */}
    <mesh position={[9.52, 1.6, 1]}>
      <planeGeometry args={[5, 3.2]} />
      <meshStandardMaterial color="#a9c2c8" transparent opacity={0.18} roughness={0.08} metalness={0.15} side={DoubleSide} />
    </mesh>
    {[-1.48, -0.5, 0.48, 1.48].map((z) => (
      <mesh key={`mullion-${z}`} position={[9.51, 1.6, 1 + z]}>
        <boxGeometry args={[0.05, 3.2, 0.045]} />
        <meshStandardMaterial color="#2b3438" roughness={0.45} metalness={0.4} />
      </mesh>
    ))}
    <mesh position={[9.51, 1.6, 1]}>
      <boxGeometry args={[0.06, 0.06, 5]} />
      <meshStandardMaterial color="#2b3438" roughness={0.45} metalness={0.4} />
    </mesh>
    <mesh position={[9.51, 2.65, 1]}>
      <boxGeometry args={[0.06, 0.06, 5]} />
      <meshStandardMaterial color="#2b3438" roughness={0.45} metalness={0.4} />
    </mesh>

    {/* 门：略微开启，给 S09-04 一个暖光溢出的缝。 */}
    <group position={[9.48, 1.25, 2.05]} rotation={[0, -0.55, 0]}>
      <mesh>
        <boxGeometry args={[0.04, 2.35, 0.86]} />
        <meshStandardMaterial color="#b8d0d2" transparent opacity={0.28} roughness={0.12} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.45]}>
        <boxGeometry args={[0.05, 2.35, 0.05]} />
        <meshStandardMaterial color="#263136" roughness={0.45} metalness={0.42} />
      </mesh>
    </group>

    {/* 后墙货架：三排商品，不做品牌，只做色块。 */}
    {[0, 1, 2].map((row) => (
      <mesh key={`shelf-${row}`} position={[14.2, 0.62 + row * 0.52, 1]}>
        <boxGeometry args={[0.42, 0.045, 4.3]} />
        <meshStandardMaterial color="#5b5248" roughness={0.86} />
      </mesh>
    ))}
    {SHELF_PRODUCTS.map((product, index) => (
      <mesh key={`product-${index}`} position={[product.x, product.y, product.z]} castShadow>
        <boxGeometry args={[0.2, product.height, 0.17]} />
        <meshStandardMaterial color={product.color} roughness={0.78} />
      </mesh>
    ))}

    {/* 冷柜：白色发光背板 + 玻璃门。 */}
    <group position={[14.15, 1.15, -1.05]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.5, 2.1, 1.0]} />
        <meshStandardMaterial color="#d9e2df" emissive="#b7d9d3" emissiveIntensity={1.2} roughness={0.32} />
      </mesh>
      <mesh position={[-0.27, 0, 0]}>
        <boxGeometry args={[0.03, 2.0, 0.92]} />
        <meshStandardMaterial color="#9fc3c4" transparent opacity={0.35} roughness={0.08} metalness={0.2} />
      </mesh>
    </group>

    {/* 收银台。 */}
    <group position={[13.15, 0.48, 0.55]}>
      <mesh castShadow>
        <boxGeometry args={[1.0, 0.95, 1.9]} />
        <meshStandardMaterial color="#7b5c43" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[1.06, 0.08, 1.98]} />
        <meshStandardMaterial color="#c7b59b" roughness={0.48} metalness={0.08} />
      </mesh>
      <mesh position={[0.15, 0.72, 0.32]} rotation={[0, -0.35, 0]}>
        <boxGeometry args={[0.34, 0.26, 0.26]} />
        <meshStandardMaterial color="#2c373d" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0.15, 0.82, 0.33]} rotation={[0, -0.35, 0]}>
        <planeGeometry args={[0.22, 0.14]} />
        <meshStandardMaterial color="#8fd0b7" emissive="#5fbfa2" emissiveIntensity={0.8} />
      </mesh>
    </group>

    {/* 关东煮锅与热气，给店员一个动作支点。 */}
    <group position={[13.05, 0.9, 1.45]}>
      <mesh>
        <cylinderGeometry args={[0.28, 0.28, 0.18, 16]} />
        <meshStandardMaterial color="#8d918c" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.02, 16]} />
        <meshStandardMaterial color="#d8b36a" emissive="#b07a36" emissiveIntensity={0.25} />
      </mesh>
    </group>

    {/* 顶灯：长条乳白灯管。 */}
    {[0.0, 1.0, 2.0].map((z) => (
      <group key={`light-${z}`} position={[12, 3.05, z]}>
        <mesh>
          <boxGeometry args={[3.8, 0.06, 0.18]} />
          <meshStandardMaterial color="#fff4dc" emissive="#ffe8bd" emissiveIntensity={2.4} />
        </mesh>
      </group>
    ))}
  </group>
));

StoreShell.displayName = 'StoreShell';

export const Store09 = memo(() => (
  <group name="store-09">
    <StoreShell />
    {/* 街外湿地面，给隔玻璃镜头一点反射。 */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.5, 0.005, 1]}>
      <planeGeometry args={[5, 6]} />
      <meshStandardMaterial color="#2a3338" roughness={0.28} metalness={0.42} />
    </mesh>
  </group>
));

Store09.displayName = 'Store09';

export const StoreLighting = () => (
  <>
    <ambientLight intensity={0.62} />
    <hemisphereLight args={['#fff1d6', '#5c5146', 0.55]} />
    <pointLight color="#ffe2b0" intensity={16} distance={8} decay={2} position={[11.6, 2.75, 1.6]} />
    <pointLight color="#fff0cd" intensity={12} distance={7} decay={2} position={[13.4, 2.7, 0.2]} />
    <pointLight color="#b9e4dc" intensity={8} distance={5} decay={2} position={[13.9, 1.8, -1.0]} />
    <pointLight color="#ffd39a" intensity={6} distance={4} decay={2} position={[9.7, 2.2, 2.0]} />
  </>
);
