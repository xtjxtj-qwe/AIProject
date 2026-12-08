import hudSource from '../../data/hud.json' with {type: 'json'};
import {countdownSeconds, formatCountdown} from '../../lib/countdown';
import type {Vec3} from './camera';

export type HudAnchor = {
  readonly id: string;
  readonly shot: string;
  readonly label: string;
  readonly pos: readonly number[];
  readonly value: string;
  readonly from: number;
  readonly to: number;
};

export const HUD_ANCHORS = hudSource.anchors as readonly HudAnchor[];
export const HUD_PROTAGONIST_PLACEHOLDER = hudSource.protagonistPlaceholderValue;

export const anchorById = (id: string): HudAnchor => {
  const anchor = HUD_ANCHORS.find((item) => item.id === id);
  if (!anchor) throw new Error(`missing HUD anchor ${id}`);
  return anchor;
};

export const anchorPos = (anchor: HudAnchor): Vec3 => [
  anchor.pos[0] ?? 0,
  anchor.pos[1] ?? 0,
  anchor.pos[2] ?? 0,
];

export const isAnchorActive = (anchor: HudAnchor, frame: number): boolean =>
  frame >= anchor.from && frame <= anchor.to;

export const anchorValue = (anchor: HudAnchor, frame: number): string => {
  if (anchor.value === 'countdown') {
    return formatCountdown(countdownSeconds(Math.max(anchor.from, Math.min(frame, anchor.to))));
  }
  return anchor.value;
};

export const activeAnchors = (frame: number): readonly HudAnchor[] =>
  HUD_ANCHORS.filter((anchor) => isAnchorActive(anchor, frame));

export const targetAnchor = anchorById('HUD-TARGET');
export const protagonistAnchor = anchorById('HUD-PROTAGONIST');
export const s02Anchors = [anchorById('HUD-S02-A'), anchorById('HUD-S02-B'), anchorById('HUD-S02-C')] as const;
