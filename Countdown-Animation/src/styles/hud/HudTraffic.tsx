import {useCurrentFrame} from 'remotion';
import {ISO_PARKED, ISO_TRAFFIC} from '../isometric/data';
import {worldFrame} from '../../lib/freeze';
import {HUD} from './theme';

const wrap = (value: number, min: number, max: number): number => {
  const span = max - min;
  return ((((value - min) % span) + span) % span) + min;
};

const Car = ({
  color,
  roof,
  x,
  z,
  yaw,
}: {
  color: string;
  roof: string;
  x: number;
  z: number;
  yaw: number;
}) => (
  <group position={[x, 0.28, z]} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.16, 0]}>
      <boxGeometry args={[1.65, 0.32, 0.7]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.76} emissive="#0b3645" emissiveIntensity={0.2} />
    </mesh>
    <mesh position={[0, 0.41, 0]}>
      <boxGeometry args={[0.78, 0.2, 0.56]} />
      <meshStandardMaterial color={roof} roughness={0.32} metalness={0.72} />
    </mesh>
    <mesh position={[0, 0.255, 0.362]}>
      <boxGeometry args={[1.5, 0.025, 0.012]} />
      <meshBasicMaterial color={HUD.cyan} transparent opacity={0.6} toneMapped={false} />
    </mesh>
    {[-0.52, 0.52].map((side) => (
      <mesh key={side} position={[side, 0.22, 0.355]}>
        <boxGeometry args={[0.19, 0.045, 0.02]} />
        <meshBasicMaterial color={HUD.white} toneMapped={false} />
      </mesh>
    ))}
    <mesh position={[1.13, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
      <planeGeometry args={[0.5, 1.5]} />
      <meshBasicMaterial color={HUD.cyan} transparent opacity={0.045} side={2} depthWrite={false} />
    </mesh>
  </group>
);

/** 车辆使用 worldFrame：frame 330 起全部停在路面上，只有 HUD 扫描继续。 */
export const HudTraffic = () => {
  const frame = useCurrentFrame();
  // S03 起摄影机贴近街面，近处车辆会变成横贯画面的巨块；近景只保留人物与 HUD。
  if (frame >= 180) return null;
  const t = worldFrame(frame) / 30;
  return (
    <group>
      {ISO_TRAFFIC.map((car) => {
        if (car.axis === 'z') {
          return (
            <Car
              key={car.id}
              color={car.color}
              roof={car.roof}
              x={car.lane}
              z={wrap(car.start + car.speed * t, -58, 42)}
              yaw={car.speed < 0 ? Math.PI : 0}
            />
          );
        }
        return (
          <Car
            key={car.id}
            color={car.color}
            roof={car.roof}
            x={wrap(car.start + car.speed * t, -58, 58)}
            z={car.lane}
            yaw={car.speed < 0 ? -Math.PI / 2 : Math.PI / 2}
          />
        );
      })}
      {ISO_PARKED.map((car) => (
        <Car key={car.id} color={car.color} roof={car.roof} x={car.x} z={car.z} yaw={car.yaw} />
      ))}
    </group>
  );
};
