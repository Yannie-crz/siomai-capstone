/**
 * Quadrant-based spatial indexing utilities
 * 
 * Divides the map into a grid of quadrants for efficient location filtering.
 * Each quadrant is approximately 11km x 11km (0.1° lat/lng).
 * 
 * Grid is centered around Manila, Philippines region:
 * - Latitude: 14.3° to 14.8° (5 rows)
 * - Longitude: 120.8° to 121.3° (5 columns)
 */

// Manila region bounds (expandable)
export const GRID_CONFIG = {
  minLat: 14.3,
  maxLat: 14.8,
  minLng: 120.8,
  maxLng: 121.3,
  cellSize: 0.1, // ~11km
};

export interface QuadrantBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface LocationPoint {
  lat: number;
  lng: number;
}

/**
 * Calculate quadrant key from coordinates
 * Format: "Q{row}{col}" e.g., "Q23" for row 2, col 3
 */
export function getQuadrantKey(lat: number, lng: number): string {
  const row = Math.floor((lat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize);
  const col = Math.floor((lng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize);
  
  // Clamp to valid range
  const clampedRow = Math.max(0, Math.min(row, 9));
  const clampedCol = Math.max(0, Math.min(col, 9));
  
  return `Q${clampedRow}${clampedCol}`;
}

/**
 * Get the bounds of a quadrant from its key
 */
export function getQuadrantBounds(key: string): QuadrantBounds | null {
  const match = key.match(/^Q(\d)(\d)$/);
  if (!match) return null;
  
  const row = parseInt(match[1], 10);
  const col = parseInt(match[2], 10);
  
  return {
    minLat: GRID_CONFIG.minLat + row * GRID_CONFIG.cellSize,
    maxLat: GRID_CONFIG.minLat + (row + 1) * GRID_CONFIG.cellSize,
    minLng: GRID_CONFIG.minLng + col * GRID_CONFIG.cellSize,
    maxLng: GRID_CONFIG.minLng + (col + 1) * GRID_CONFIG.cellSize,
  };
}

/**
 * Get all quadrant keys that intersect with a bounding box (viewport)
 */
export function getQuadrantsInBounds(bounds: QuadrantBounds): string[] {
  const keys: string[] = [];
  
  const startRow = Math.max(0, Math.floor((bounds.minLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize));
  const endRow = Math.min(9, Math.floor((bounds.maxLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize));
  const startCol = Math.max(0, Math.floor((bounds.minLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize));
  const endCol = Math.min(9, Math.floor((bounds.maxLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize));
  
  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      keys.push(`Q${row}${col}`);
    }
  }
  
  return keys;
}

/**
 * Filter locations to only those within a bounding box
 */
export function filterLocationsByBounds<T extends LocationPoint>(
  locations: T[],
  bounds: QuadrantBounds
): T[] {
  return locations.filter(
    (loc) =>
      loc.lat >= bounds.minLat &&
      loc.lat <= bounds.maxLat &&
      loc.lng >= bounds.minLng &&
      loc.lng <= bounds.maxLng
  );
}

/**
 * Group locations by quadrant key for efficient lookup
 */
export function groupByQuadrant<T extends LocationPoint>(
  locations: T[]
): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  
  for (const loc of locations) {
    const key = getQuadrantKey(loc.lat, loc.lng);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(loc);
  }
  
  return groups;
}

/**
 * Check if a point is within bounds
 */
export function isPointInBounds(point: LocationPoint, bounds: QuadrantBounds): boolean {
  return (
    point.lat >= bounds.minLat &&
    point.lat <= bounds.maxLat &&
    point.lng >= bounds.minLng &&
    point.lng <= bounds.maxLng
  );
}

/**
 * Calculate distance between two points in kilometers (Haversine formula)
 */
export function distanceKm(p1: LocationPoint, p2: LocationPoint): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(p2.lat - p1.lat);
  const dLng = toRad(p2.lng - p1.lng);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Find locations within a radius of a center point
 */
export function filterLocationsInRadius<T extends LocationPoint>(
  locations: T[],
  center: LocationPoint,
  radiusKm: number
): T[] {
  return locations.filter((loc) => distanceKm(loc, center) <= radiusKm);
}
