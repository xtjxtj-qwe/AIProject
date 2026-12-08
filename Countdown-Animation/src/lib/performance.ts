import {clamp, easingByName} from './math';
import {worldFrame} from './freeze';
import {FPS} from './timeline';

/**
 * 主角表演的“动作表”。这是全片唯一允许驱动主角的动画来源：
 * 冻结后（330+）主角只做这里登记的动作，且第一个动作必须是眨眼（眼睛先动）。
 * 动作区间左闭右开；同一部件多个动作的值会叠加（本阶段刻意保持互不重叠）。
 */
export type ActorPart = 'blink' | 'eyes' | 'headYaw' | 'headPitch' | 'chest';

export type ActorAction = {
  readonly id: string;
  readonly part: ActorPart;
  readonly from: number;
  readonly to: number;
  readonly amount: number;
  readonly easing: string;
  readonly note: string;
};

export const PROTAGONIST_ACTIONS: readonly ActorAction[] = [
  {
    id: 'scan-up-00',
    part: 'headPitch',
    from: 78,
    to: 84,
    amount: 0.35,
    easing: 'easeInOutCubic',
    note: 'S01 抬头扫视路人头顶（第一次暗示，幅度很小）',
  },
  {
    id: 'scan-down-00',
    part: 'headPitch',
    from: 86,
    to: 92,
    amount: -0.35,
    easing: 'easeInOutCubic',
    note: '视线落回前方；与 scan-up-00 相抵，头部回到中立位',
  },
  {
    id: 'blink-01',
    part: 'blink',
    from: 334,
    to: 338,
    amount: 1,
    easing: 'linear',
    note: '冻结后第一次动作：眨眼（证明他还“活着”）',
  },
  {
    id: 'eye-shift-01',
    part: 'eyes',
    from: 342,
    to: 352,
    amount: 1,
    easing: 'easeOutCubic',
    note: '眼球向左转，发现周围的人都不动',
  },
  {
    id: 'head-turn-01',
    part: 'headYaw',
    from: 352,
    to: 368,
    amount: 1,
    easing: 'easeInOutCubic',
    note: '头部缓慢转动约 25°，身体仍僵',
  },
  {
    id: 'torso-settle-01',
    part: 'chest',
    from: 366,
    to: 382,
    amount: 1,
    easing: 'easeOutCubic',
    note: '轻微后仰：重心变化，不做英雄化',
  },
  {
    id: 'head-up-01',
    part: 'headPitch',
    from: 412,
    to: 426,
    amount: 1,
    easing: 'easeInOutCubic',
    note: '抬头，视线越过画面顶端 → 自己的倒计时',
  },
  {
    id: 'blink-02',
    part: 'blink',
    from: 428,
    to: 432,
    amount: 1,
    easing: 'linear',
    note: '看到数字后的第二次眨眼',
  },
];

export const actionProgress = (frame: number, action: ActorAction): number => {
  if (action.part === 'blink') {
    // 眨眼必须是“闭合再打开”的脉冲，不能像其他部件那样把末值保持住。
    if (frame <= action.from || frame >= action.to) return 0;
    const raw = (frame - action.from) / (action.to - action.from);
    return Math.sin(Math.PI * raw) * action.amount;
  }
  if (frame < action.from) return 0;
  if (frame >= action.to) return action.amount;
  const raw = (frame - action.from) / (action.to - action.from);
  return easingByName(action.easing)(clamp(raw, 0, 1)) * action.amount;
};

export const partValue = (frame: number, part: ActorPart): number =>
  PROTAGONIST_ACTIONS.filter((action) => action.part === part).reduce(
    (sum, action) => sum + actionProgress(frame, action),
    0,
  );

/** 呼吸：跟随世界时钟 → 330 之后自动停住（主角在冻结段只剩登记动作）。 */
export const breathValue = (frame: number): number =>
  Math.sin((worldFrame(frame) / FPS) * ((Math.PI * 2) / 4.2));
