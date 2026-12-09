const STORAGE_KEYS = {
  seenIntro: 'bday_dec9_seen_intro',
  coupons: 'bday_dec9_redeemed_coupons',
  wishes: 'bday_dec9_custom_wishes',
};

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function hasSeenIntro() {
  try {
    return localStorage.getItem(STORAGE_KEYS.seenIntro) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    localStorage.setItem(STORAGE_KEYS.seenIntro, '1');
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function getRedeemedCoupons() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.coupons);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRedeemedCoupon(id) {
  try {
    const current = getRedeemedCoupons();
    if (!current.includes(id)) {
      current.push(id);
      localStorage.setItem(STORAGE_KEYS.coupons, JSON.stringify(current));
    }
    return current;
  } catch {
    return [id];
  }
}

export function getCustomWishes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.wishes);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addCustomWish(text) {
  try {
    const current = getCustomWishes();
    const updated = [...current, { id: `cw-${Date.now()}`, label: 'Your Wish', wish: text }];
    localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}
