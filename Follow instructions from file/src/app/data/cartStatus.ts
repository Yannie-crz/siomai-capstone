export const CART_ONLINE_THRESHOLD_MINUTES = 15;

export function getCartLastSeen(cart: any) {
  return cart?.lastLocation?.updatedAt || (cart?.path?.length ? cart.path[cart.path.length - 1]?.createdAt : null);
}

export function isCartOnline(cart: any, thresholdMinutes = CART_ONLINE_THRESHOLD_MINUTES) {
  const lastSeen = getCartLastSeen(cart);
  if (!lastSeen) return false;
  const status = cart?.lastLocation?.status;
  if (status && status !== "active") return false;
  return Date.now() - new Date(lastSeen).getTime() <= thresholdMinutes * 60 * 1000;
}

export function getCartRelativeTime(ts: string | null | undefined) {
  if (!ts) return null;
  const diffMs = Date.now() - new Date(ts).getTime();
  if (diffMs < 0) return "Just now";
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes === 1) return "1 min ago";
  if (minutes < 60) return `${minutes} mins ago`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "1 hr ago";
  if (hours < 24) return `${hours} hrs ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
