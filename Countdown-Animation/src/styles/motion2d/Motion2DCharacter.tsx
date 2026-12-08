import {getCharacterAsset, type CharacterAsset, type CharacterMotion} from '../../characters/types';
import {sampleCharacterMotion} from '../../characters/performance';
import type {Motion2DFigureSpec} from './layout';
import {motionWorldFrame} from './layout';
import {M2} from './theme';

type Props = {
  readonly figure: Motion2DFigureSpec;
  readonly frame: number;
};

type CharacterColors = {
  readonly coat: string;
  readonly trouser: string;
  readonly skin: string;
  readonly hair: string;
  readonly accent: string;
};

const PALETTE: Record<NonNullable<Motion2DFigureSpec['palette']>, CharacterColors> = {
  warm: {coat: '#B57C58', trouser: '#3C3431', skin: '#C7A088', hair: '#2A211E', accent: '#E5B06B'},
  cool: {coat: '#5C7C87', trouser: '#26343B', skin: '#C8A58B', hair: '#242422', accent: '#B9D1D0'},
  dark: {coat: '#3B4A53', trouser: '#1C262C', skin: '#B89278', hair: '#1C1B1B', accent: '#9AAEAD'},
  light: {coat: '#B8A995', trouser: '#4D4942', skin: '#D0AC91', hair: '#332927', accent: '#E5D5B8'},
};

const colorsFor = (figure: Motion2DFigureSpec, asset: CharacterAsset): CharacterColors => {
  if (figure.role === 'target') {
    return {
      coat: M2.targetCoat,
      trouser: M2.targetTrouser,
      skin: M2.skinTarget,
      hair: '#2B211F',
      accent: '#E8B37E',
    };
  }
  if (figure.role === 'protagonist') {
    return {
      coat: M2.protagonistCoat,
      trouser: M2.protagonistTrouser,
      skin: M2.skinProtagonist,
      hair: M2.hair,
      accent: '#8EA6AF',
    };
  }
  return PALETTE[figure.palette ?? 'cool'] ?? {
    coat: asset.topColor,
    trouser: asset.bottomColor,
    skin: asset.skinColor,
    hair: asset.hairColor,
    accent: asset.accentColor,
  };
};

/**
 * 2D 角色是“可读剪影 + 局部关节”的有限动画木偶，不是写实人物：
 * 分层顺序固定为 影子 → 后发/后手臂 → 腿 → 大衣 → 头/脸 → 前臂；
 * 头绕颈部枢轴、腿绕髋部枢轴、手臂绕肩部枢轴，所有驱动量来自共用 CharacterMotion。
 */
export const Motion2DCharacter = ({figure, frame}: Props) => {
  const asset = getCharacterAsset(figure.assetId);
  const motionFrame = figure.role === 'protagonist' ? frame : motionWorldFrame(frame);
  const motion: CharacterMotion = sampleCharacterMotion(asset, motionFrame, figure.gait);
  const colors = colorsFor(figure, asset);
  const scale = figure.height / 600;
  const eyeOpen = 1 - Math.min(1, motion.blink) * 0.92;
  const headYaw = motion.headYaw * 10;
  const faceShift = motion.headYaw * 24;
  const headLift = motion.headPitch * 42;
  const eyeShift = motion.eyeShift * 5;
  const pupilY = motion.headPitch * 22;
  const chestAngle = motion.chestPitch * 18;
  const coatLength = asset.outfit === 'longcoat' ? 330 : asset.outfit === 'coat' ? 290 : 250;

  return (
    <g
      transform={`translate(${figure.x} ${figure.groundY}) scale(${figure.facing * scale} ${scale})`}
      opacity={figure.opacity ?? 1}
      data-character-id={figure.id}
      data-role={figure.role}
    >
      <ellipse cx={0} cy={2} rx={58} ry={9} fill={M2.ink} opacity={0.16} />

      <g transform={`translate(0 ${-motion.rootY * 120})`}>
        {/* 后发：目标女性的肩长发必须先于头和身体绘制。 */}
        {asset.hair === 'shoulder' ? (
          <path
            d="M -52 -558 C -75 -610 -50 -650 0 -650 C 53 -650 74 -607 54 -554 L 68 -440 C 52 -423 37 -427 28 -454 L 25 -525 L -25 -525 L -29 -454 C -42 -425 -59 -423 -72 -444 Z"
            fill={colors.hair}
          />
        ) : null}

        {/* 后手臂：先画在躯干后面，避免肩部出现缝。 */}
        <g transform={`translate(-88 -410) rotate(${motion.armL * 44})`}>
          <path d="M 0 0 C -9 66 -10 152 2 235" fill="none" stroke={colors.coat} strokeWidth={28} strokeLinecap="round" />
          <circle cx={2} cy={240} r={12} fill={colors.skin} />
        </g>

        {/* 腿：从髋部旋转，脚掌留在接地附近。 */}
        <g transform={`translate(-29 -250) rotate(${motion.legL * 24})`}>
          <path d="M 0 0 L 0 238" fill="none" stroke={colors.trouser} strokeWidth={38} strokeLinecap="round" />
          <path d="M -22 238 Q 2 252 28 238" fill="none" stroke={M2.ink} strokeWidth={12} strokeLinecap="round" />
        </g>
        <g transform={`translate(29 -250) rotate(${motion.legR * 24})`}>
          <path d="M 0 0 L 0 238" fill="none" stroke={colors.trouser} strokeWidth={38} strokeLinecap="round" />
          <path d="M -22 238 Q 2 252 28 238" fill="none" stroke={M2.ink} strokeWidth={12} strokeLinecap="round" />
        </g>

        {/* 躯干/大衣：不同服装只改下摆长度与领口，不改角色身份。 */}
        <g transform={`rotate(${chestAngle} 0 -255)`}>
          <path
            d={`M -82 -430 C -104 -390 -112 -300 -108 ${-450 + coatLength} L -55 ${-430 + coatLength} L 0 ${-445 + coatLength} L 58 ${-430 + coatLength} L 108 ${-450 + coatLength} C 112 -300 104 -390 82 -430 Z`}
            fill={colors.coat}
            stroke={M2.ink}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path d="M -82 -430 L -32 -370 L 0 -420 L 32 -370 L 82 -430" fill="none" stroke={colors.accent} strokeWidth={3} opacity={0.8} />
          {figure.role === 'target' ? (
            <>
              <path d="M -44 -407 L -20 -382 L 0 -415 L 22 -382 L 46 -407" fill="none" stroke={M2.cream} strokeWidth={5} opacity={0.68} />
              <path d="M -105 -286 L 105 -286" stroke={M2.ink} strokeWidth={12} opacity={0.55} />
              <path d="M -106 -300 L 106 -300" stroke={colors.accent} strokeWidth={2} opacity={0.7} />
              <path d="M 0 -257 L 0 -120" stroke={M2.ink} strokeWidth={4} opacity={0.55} />
              <circle cx={0} cy={-294} r={6} fill={M2.ink} opacity={0.72} />
              <path d={`M -78 ${-200 + coatLength * 0.18} L -58 ${-430 + coatLength}`} stroke={M2.ink} strokeWidth={2} opacity={0.22} />
              <path d={`M 78 ${-200 + coatLength * 0.18} L 58 ${-430 + coatLength}`} stroke={M2.ink} strokeWidth={2} opacity={0.22} />
            </>
          ) : figure.role === 'protagonist' ? (
            <>
              <path d="M -5 -425 L -5 -225" stroke={M2.ink} strokeWidth={3} opacity={0.8} />
              <path d="M -31 -420 L -8 -392 L 8 -392 L 31 -420" fill="none" stroke={M2.cream} strokeWidth={4} opacity={0.62} />
              <circle cx={-5} cy={-330} r={3} fill={colors.accent} opacity={0.85} />
              <circle cx={-5} cy={-268} r={3} fill={colors.accent} opacity={0.85} />
            </>
          ) : (
            <path d="M -58 -365 L 58 -365" stroke={colors.accent} strokeWidth={4} opacity={0.48} />
          )}
        </g>

        {/* 颈部与头部：头部组绕颈枢轴旋转，五官再随视线横移。 */}
        <g transform={`translate(0 -480) rotate(${headYaw}) translate(0 480) translate(0 ${headLift})`}>
          <path d="M -16 -475 L -16 -440 L 16 -440 L 16 -475" fill={colors.skin} />
          <g transform={`translate(${faceShift} 0)`}>
            <ellipse cx={0} cy={-536} rx={53} ry={59} fill={colors.skin} stroke={M2.ink} strokeWidth={2} />

            {/* 耳朵与脸侧阴影，给平涂轮廓一点结构。 */}
            <ellipse cx={-54} cy={-535} rx={10} ry={17} fill={colors.skin} stroke={M2.ink} strokeWidth={2} />
            <ellipse cx={54} cy={-535} rx={10} ry={17} fill={colors.skin} stroke={M2.ink} strokeWidth={2} />
            <path d="M 28 -575 C 40 -552 39 -518 26 -493" fill="none" stroke={M2.ink} strokeWidth={2} opacity={0.15} />

            {/* 眉、眼、鼻、嘴。眨眼只改眼高，眼球平移只改瞳孔 x。 */}
            <path d="M -38 -564 L -10 -561" fill="none" stroke={colors.hair} strokeWidth={6} strokeLinecap="round" />
            <path d="M 11 -561 L 39 -564" fill="none" stroke={colors.hair} strokeWidth={6} strokeLinecap="round" />
            {eyeOpen < 0.14 ? (
              <>
                <path d="M -37 -543 Q -22 -537 -8 -543" fill="none" stroke={M2.ink} strokeWidth={4} strokeLinecap="round" />
                <path d="M 9 -543 Q 24 -537 38 -543" fill="none" stroke={M2.ink} strokeWidth={4} strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx={-23 + eyeShift} cy={-543} rx={12} ry={8 * eyeOpen} fill={M2.cream} stroke={M2.ink} strokeWidth={2} />
                <ellipse cx={23 + eyeShift} cy={-543} rx={12} ry={8 * eyeOpen} fill={M2.cream} stroke={M2.ink} strokeWidth={2} />
                <circle cx={-23 + eyeShift * 1.2} cy={-543 + pupilY} r={4.5} fill={M2.ink} />
                <circle cx={23 + eyeShift * 1.2} cy={-543 + pupilY} r={4.5} fill={M2.ink} />
                <circle cx={-21 + eyeShift * 1.2} cy={-545 + pupilY} r={1.5} fill={M2.cream} />
                <circle cx={25 + eyeShift * 1.2} cy={-545 + pupilY} r={1.5} fill={M2.cream} />
              </>
            )}
            <path d="M -2 -535 Q 1 -521 -6 -516" fill="none" stroke={M2.ink} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
            <path d="M -13 -498 Q 0 -491 14 -499" fill="none" stroke={M2.ink} strokeWidth={3} strokeLinecap="round" opacity={0.72} />

            {/* 前发/帽子/兜帽。 */}
            {asset.hair === 'short' ? (
              <path
                d="M -53 -551 C -56 -610 -24 -633 3 -632 C 33 -632 57 -610 54 -551 C 38 -583 15 -592 -5 -586 C -20 -582 -35 -575 -48 -552 Z"
                fill={colors.hair}
                stroke={M2.ink}
                strokeWidth={2}
              />
            ) : null}
            {asset.hair === 'shoulder' ? (
              <>
                <path
                  d="M -53 -557 C -53 -611 -28 -638 2 -638 C 34 -638 57 -612 54 -556 C 38 -587 18 -596 -2 -590 C -22 -585 -38 -578 -48 -556 Z"
                  fill={colors.hair}
                  stroke={M2.ink}
                  strokeWidth={2}
                />
                <path d="M -53 -566 C -67 -522 -66 -471 -57 -431 L -30 -442 L -37 -549 Z" fill={colors.hair} />
                <path d="M 53 -566 C 67 -522 66 -471 57 -431 L 30 -442 L 37 -549 Z" fill={colors.hair} />
              </>
            ) : null}
            {asset.hair === 'cap' ? (
              <>
                <path d="M -52 -574 C -42 -616 40 -620 53 -574 L 53 -566 L -52 -566 Z" fill={colors.accent} stroke={M2.ink} strokeWidth={2} />
                <path d="M 20 -570 Q 58 -566 75 -553 Q 42 -548 18 -557 Z" fill={colors.accent} stroke={M2.ink} strokeWidth={2} />
              </>
            ) : null}
            {asset.hair === 'hood' ? (
              <path
                d="M -59 -549 C -65 -621 63 -634 61 -547 C 54 -590 20 -606 -8 -592 C -31 -582 -45 -569 -59 -549 Z"
                fill={colors.coat}
                stroke={M2.ink}
                strokeWidth={2}
              />
            ) : null}
          </g>
        </g>

        {/* 前手臂：肩部枢轴，轻微摆动。 */}
        <g transform={`translate(88 -410) rotate(${motion.armR * 44})`}>
          <path d="M 0 0 C 9 66 10 152 -2 235" fill="none" stroke={colors.coat} strokeWidth={28} strokeLinecap="round" />
          <circle cx={-2} cy={240} r={12} fill={colors.skin} />
        </g>
      </g>
    </g>
  );
};
