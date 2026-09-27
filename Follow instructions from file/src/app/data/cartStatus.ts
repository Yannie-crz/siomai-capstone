export const CART_ONLINE_THRESHOLD_MINUTES = 15;

export function getCartLastSeen(cart: any) {
  return (
    cart?.lastLocation?.updatedAt ||
    cart?.lastLocation?.updated_at ||
    cart?.lastLocation?.date ||
    (cart?.path?.length ? (cart.path[cart.path.length - 1]?.createdAt || cart.path[cart.path.length - 1]?.created_at) : null) ||
    cart?.activeDispatchTime ||
    cart?.active_dispatch_time ||
    null
  );
}

export function isCartOnline(cart: any, thresholdMinutes = CART_ONLINE_THRESHOLD_MINUTES) {
  const lastSeen = getCartLastSeen(cart);
  if (!lastSeen) return false;
  const status = cart?.lastLocation?.status;
  if (status && status !== "active") return false;
  const diffMs = Date.now() - new Date(lastSeen).getTime();
  if (isNaN(diffMs)) return false;
  // Consider online if updated within thresholdMinutes (allowing 10 minutes forward drift for client/server clock variance)
  return diffMs >= -600000 && diffMs <= thresholdMinutes * 60 * 1000;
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

export function formatCartLastSeen(lastSeen?: string | null): string | null {
  if (!lastSeen) return null;
  const d = new Date(lastSeen);
  if (isNaN(d.getTime())) return String(lastSeen);
  const datePart = d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  const timePart = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `${datePart}, ${timePart}`;
}
