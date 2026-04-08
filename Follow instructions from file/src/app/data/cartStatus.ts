export const CART_ONLINE_THRESHOLD_MINUTES = 10;

export function getCartLastSeen(cart: any) {
  return cart?.lastLocation?.updatedAt || (cart?.path?.length ? cart.path[cart.path.length - 1]?.createdAt : null);
}

export function isCartOnline(cart: any, thresholdMinutes = CART_ONLINE_THRESHOLD_MINUTES) {
  const lastSeen = getCartLastSeen(cart);
  if (!lastSeen) return false;
  if (cart?.lastLocation?.status !== "active") return false;
  return Date.now() - new Date(lastSeen).getTime() <= thresholdMinutes * 60 * 1000;
}
