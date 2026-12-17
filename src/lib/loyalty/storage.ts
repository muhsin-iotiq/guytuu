/** Stamps a card holds before it turns into a gift. */
export const STAMPS_PER_REWARD = 6;

const KEY = "guytu-loyalty-v1";
/** How many used QR ids to remember; tokens expire long before this rolls over. */
const USED_LIMIT = 60;

export type LoyaltyState = {
  /** Stamps collected and not yet exchanged; may exceed STAMPS_PER_REWARD. */
  stamps: number;
  /** Gifts already handed over. */
  rewards: number;
  /** Ids of QR tokens this device has already used. */
  used: string[];
  lastStampAt: number | null;
  lastRewardAt: number | null;
};

export const EMPTY_STATE: LoyaltyState = {
  stamps: 0,
  rewards: 0,
  used: [],
  lastStampAt: null,
  lastRewardAt: null,
};

function count(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;
}

function time(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function loadLoyalty(): LoyaltyState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY_STATE;
    const data = JSON.parse(raw) as Partial<LoyaltyState>;
    return {
      stamps: count(data.stamps),
      rewards: count(data.rewards),
      used: Array.isArray(data.used)
        ? data.used.filter((id): id is string => typeof id === "string")
        : [],
      lastStampAt: time(data.lastStampAt),
      lastRewardAt: time(data.lastRewardAt),
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveLoyalty(state: LoyaltyState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the card still works for this visit.
  }
}

export function addStamp(state: LoyaltyState, tokenId: string): LoyaltyState {
  return {
    ...state,
    stamps: state.stamps + 1,
    used: [...state.used, tokenId].slice(-USED_LIMIT),
    lastStampAt: Date.now(),
  };
}

export function redeemReward(state: LoyaltyState): LoyaltyState {
  if (state.stamps < STAMPS_PER_REWARD) return state;
  return {
    ...state,
    stamps: state.stamps - STAMPS_PER_REWARD,
    rewards: state.rewards + 1,
    lastRewardAt: Date.now(),
  };
}

/** The id part of a token, readable without the secret. */
export function tokenId(token: string) {
  return token.split(".")[0] ?? "";
}
