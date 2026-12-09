import {AbsoluteFill, Img, staticFile} from 'remotion';

/**
 * VISUAL-08 联系表：3×3，九格。
 * 正面 / 3-4 / 3-4 侧面 / 惊讶 / 紧张 / 视线 / 回稳 / 眨眼 / 原 S05 对照。
 */

const CELLS = [
  {src: 'visual08/front.jpg', label: 'FRONT · NEUTRAL', note: '正面 / 中性'},
  {src: 'visual08/threequarter.jpg', label: '3/4 · NEUTRAL', note: '3/4 近景'},
  {src: 'visual08/side.jpg', label: '3/4 SIDE', note: '3/4 侧面（非 90°）'},
  {src: 'visual08/surprise.jpg', label: 'SURPRISE · F36', note: '惊讶'},
  {src: 'visual08/tension.jpg', label: 'TENSION · F72', note: '紧张/犹豫'},
  {src: 'visual08/gaze.jpg', label: 'GAZE · F92', note: '视线转移'},
  {src: 'visual08/return.jpg', label: 'RETURN · F126', note: '回到稳定'},
  {src: 'visual08/blink.jpg', label: 'BLINK · F10', note: '眨眼'},
  {src: 'visual08/original-s05.jpg', label: 'ORIGINAL S05', note: '原 2.5D 近景对照'},
] as const;

export const Visual08Sheet = () => (
  <AbsoluteFill style={{backgroundColor: '#0b0f13', color: '#e8e2d6', fontFamily: 'monospace'}}>
    <div style={{display: 'flex', flexDirection: 'column', width: '100%', height: '100%'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', padding: '18px 26px 10px'}}>
        <div style={{fontSize: 26, letterSpacing: '0.16em'}}>VISUAL-08 · 2.5D 主角近景角色测试</div>
        <div style={{fontSize: 16, opacity: 0.6}}>135F · 4.5S · 30FPS · 1920×1080</div>
      </div>
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: 'repeat(3, 1fr)',
          gap: 10,
          padding: '0 22px 22px',
        }}
      >
        {CELLS.map((cell) => (
          <div key={cell.label} style={{position: 'relative', overflow: 'hidden', background: '#11171c'}}>
            <Img
              src={staticFile(cell.src)}
              style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '22px 12px 9px',
                background: 'linear-gradient(180deg, rgba(4,7,10,0) 0%, rgba(4,7,10,0.78) 100%)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <span style={{fontSize: 15, letterSpacing: '0.10em'}}>{cell.label}</span>
              <span style={{fontSize: 13, opacity: 0.62}}>{cell.note}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
