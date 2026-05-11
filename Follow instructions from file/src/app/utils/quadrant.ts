/**
 * Quadrant-based spatial indexing utilities
 *
 * Divides the map into a grid of quadrants for efficient location filtering.
 * Each quadrant is approximately 1.1km x 1.1km (0.01° lat/lng).
 *
 * Grid covers:
 * - Bacolod City: 10.6676° N, 122.9456° E (center)
 * - Talisay: 10.7483° N, 122.9801° E
 * - Victorias: 10.90154° N, 123.0705° E (north)
 * - Focused on landmass (Negros Island), expanded for full coverage
 *
 * Grid bounds (Bacolod to Victorias, optimized landmass coverage):
 * - Latitude: 10.58 to 10.92 (34 rows of 0.01°)
 * - Longitude: 122.90 to 123.15 (25 columns of 0.01°)
 */

// Grid config covering Bacolod to Victorias landmass, optimized
export const GRID_CONFIG = {
  minLat: 10.58,
  maxLat: 10.92,
  minLng: 122.90,
  maxLng: 123.15,
  cellSize: 0.01, // ~1.1km (very small grids)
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
 * Format: "Q{row:2d}{col:2d}" e.g., "Q2340" for row 23, col 40
 */
export function getQuadrantKey(lat: number, lng: number): string {
  const row = Math.floor((lat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize);
  const col = Math.floor((lng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize);

  // Calculate max indices based on grid size
  const maxRow = Math.ceil((GRID_CONFIG.maxLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize) - 1;
  const maxCol = Math.ceil((GRID_CONFIG.maxLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize) - 1;

  // Clamp to valid range
  const clampedRow = Math.max(0, Math.min(row, maxRow));
  const clampedCol = Math.max(0, Math.min(col, maxCol));

  return `Q${String(clampedRow).padStart(2, '0')}${String(clampedCol).padStart(2, '0')}`;
}

/**
 * Get the bounds of a quadrant from its key
 */
export function getQuadrantBounds(key: string): QuadrantBounds | null {
  const match = key.match(/^Q(\d{2})(\d{2})$/);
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

  const maxRow = Math.ceil((GRID_CONFIG.maxLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize) - 1;
  const maxCol = Math.ceil((GRID_CONFIG.maxLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize) - 1;

  const startRow = Math.max(0, Math.floor((bounds.minLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize));
  const endRow = Math.min(maxRow, Math.floor((bounds.maxLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize));
  const startCol = Math.max(0, Math.floor((bounds.minLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize));
  const endCol = Math.min(maxCol, Math.floor((bounds.maxLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize));

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      keys.push(`Q${String(row).padStart(2, '0')}${String(col).padStart(2, '0')}`);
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

/**
 * Get descriptive label for a quadrant key
 * Covers expanded grid: 34 rows × 25 columns (Bacolod to Victorias)
 * Format: "Q{row:2d}{col:2d}" e.g., "Q1507" for row 15, col 07
 */
export function getQuadrantLabel(key: string): string {
  const match = key.match(/^Q(\d{2})(\d{2})$/);
  if (!match) return key;

  const row = parseInt(match[1], 10);
  const col = parseInt(match[2], 10);

  // Row zones (South to North): 34 rows split into zones
  const rowZones = [
    "South Limit", "South Edge", "South", "South", "South-Central",
    "South-Central", "South-Central", "Central-South", "Central-South", "Central-South",
    "Central", "Central", "Central", "Central", "Central",
    "Central", "Central-North", "Central-North", "Central-North", "North-Central",
    "North-Central", "North-Central", "North", "North", "North",
    "North", "North", "North-Edge", "North-Edge", "North Edge",
    "North Edge", "North Edge", "North Boundary", "North Boundary"
  ];

  // Column zones (West to East): 25 columns split into zones
  const colZones = [
    "West", "West", "West-Central", "West-Central", "West-Central",
    "West-Center", "West-Center", "Center-West", "Center-West", "Center-West",
    "Central", "Central", "Central", "Central", "Central",
    "Center-East", "Center-East", "Center-East", "East-Central", "East-Central",
    "East-Central", "East-Center", "East-Center", "East", "East"
  ];

  const rowLabel = rowZones[Math.min(row, rowZones.length - 1)] || "Outer";
  const colLabel = colZones[Math.min(col, colZones.length - 1)] || "Outer";

  // Return combined label with quadrant key
  if (rowLabel === colLabel) return `${rowLabel} (${key})`;
  return `${rowLabel}-${colLabel} (${key})`;
}

/**
 * Check if a quadrant is on landmass (not water/coastal)
 */
export function isLandmassQuadrant(key: string): boolean {
  const match = key.match(/^Q(\d{2})(\d{2})$/);
  if (!match) return false;

  const row = parseInt(match[1], 10);
  const col = parseInt(match[2], 10);

  // Define landmass quadrants (exclude water areas on edges)
  // Rows 0-3: mostly water/coastal
  // Cols 0: mostly water (west edge)
  // Upper rows (27+) and edges: water/coastal areas

  if (row < 4 || row > 30) return false; // Northern and southern water
  if (col === 0 || col > 23) return false; // Western and eastern water edges

  return true;
}
