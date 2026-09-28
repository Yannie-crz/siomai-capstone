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

export function parseQuadrantKey(key: string): { row: number; col: number } | null {
  if (!key) return null;

  // Hyphenated/Named grid format: Grid R8-C4, Grid-R8-C4, G-R8-C4, Q-R8-C4, or Q-R08-C04
  const hyphenated = key.match(/^(?:Grid[ -]?|G-?|Q-?)R(\d+)-?C(\d+)$/i);
  if (hyphenated) {
    return { row: parseInt(hyphenated[1], 10), col: parseInt(hyphenated[2], 10) };
  }

  const modern = key.match(/^(?:Q|G)(\d{2})(\d{2})$/i);
  if (modern) {
    return { row: parseInt(modern[1], 10), col: parseInt(modern[2], 10) };
  }

  // Backward compatibility for legacy 10x10 keys like Q09, Q34, etc.
  const legacy = key.match(/^(?:Q|G)(\d)(\d)$/i);
  if (legacy) {
    return { row: parseInt(legacy[1], 10), col: parseInt(legacy[2], 10) };
  }

  return null;
}

/**
 * Format grid key to standard format: "Grid R8-C4"
 */
export function formatQuadrantCode(key: string): string {
  if (!key || typeof key !== "string" || key.includes("NaN") || key.toLowerCase().includes("offline")) {
    return "Offline POS";
  }
  const parsed = parseQuadrantKey(key);
  if (!parsed) return key;
  return `Grid R${parsed.row}-C${parsed.col}`;
}

/**
 * Format grid key with descriptive area name: "Grid R8-C4 (Bacolod Public Plaza)"
 */
export function formatQuadrantTag(key: string): string {
  const code = formatQuadrantCode(key);
  const label = getQuadrantLabel(key);
  return `${code} (${label})`;
}

/**
 * Format grid key with landmark name alongside for user clarity:
 * e.g., "Bacolod Public Plaza (Grid R8-C4)"
 */
export function formatQuadrantWithLandmark(
  key?: string | null,
  lat?: number | null,
  lng?: number | null,
  customLocation?: string | null
): string {
  if (!key && (lat == null || lng == null) && !customLocation) return "Bacolod Central";
  const label = resolveLocationName(customLocation, lat, lng, key);
  const code = key ? formatQuadrantCode(key) : (lat != null && lng != null ? formatQuadrantCode(getQuadrantKey(lat, lng)) : "");
  return code ? `${label} (${code})` : label;
}

// Aliases for Grid terminology
export const formatGridCode = formatQuadrantCode;
export const formatGridTag = formatQuadrantTag;
export const getGridKey = getQuadrantKey;
export const getGridBounds = getQuadrantBounds;
export const getGridLabel = getQuadrantLabel;

/**
 * Calculate quadrant key from coordinates
 * Format: "Q{row:2d}{col:2d}" e.g., "Q2340" for row 23, col 40
 */
export function getQuadrantKey(lat: number, lng: number): string {
  const numLat = Number(lat);
  const numLng = Number(lng);
  if (!Number.isFinite(numLat) || !Number.isFinite(numLng) || numLat === 0 || numLng === 0) {
    return "";
  }

  const row = Math.floor((numLat - GRID_CONFIG.minLat) / GRID_CONFIG.cellSize);
  const col = Math.floor((numLng - GRID_CONFIG.minLng) / GRID_CONFIG.cellSize);
  if (isNaN(row) || isNaN(col)) {
    return "";
  }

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
  const parsed = parseQuadrantKey(key);
  if (!parsed) return null;

  const row = parsed.row;
  const col = parsed.col;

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

export interface LandmarkPoint extends LocationPoint {
  label: string;
}

export const KNOWN_AREA_LABELS: LandmarkPoint[] = [
  { label: "BCD Siomai (Banago)", lat: 10.697570, lng: 122.955956 },
  { label: "Bacolod Public Plaza", lat: 10.6676, lng: 122.9456 },
  { label: "Bacolod City Government Center", lat: 10.6580, lng: 122.9750 },
  { label: "Capitol Park & Lagoon", lat: 10.6730, lng: 122.9510 },
  { label: "Lacson St. Commercial Strip", lat: 10.6780, lng: 122.9520 },
  { label: "SM City Bacolod", lat: 10.6710, lng: 122.9425 },
  { label: "Ayala Malls Capitol Central", lat: 10.6740, lng: 122.9485 },
  { label: "Robinsons Place Bacolod", lat: 10.6865, lng: 122.9540 },
  { label: "Libertad Public Market", lat: 10.6590, lng: 122.9480 },
  { label: "Villamonte / Burgos Market", lat: 10.6650, lng: 122.9610 },
  { label: "Central Market (Downtown)", lat: 10.6690, lng: 122.9460 },
  { label: "Mandalagan Commercial Area", lat: 10.6860, lng: 122.9560 },
  { label: "Bata / North Terminal Area", lat: 10.6980, lng: 122.9600 },
  { label: "Singcang / Goldenfield", lat: 10.6430, lng: 122.9410 },
  { label: "Alijis Commercial Hub", lat: 10.6520, lng: 122.9680 },
  { label: "Mansilingan Area", lat: 10.6550, lng: 122.9900 },
  { label: "Sum-ag Commercial District", lat: 10.6120, lng: 122.9200 },
  { label: "Tangub / Pahanocoy Area", lat: 10.6300, lng: 122.9350 },
  { label: "Bacolod South", lat: 10.6400, lng: 122.9300 },
  { label: "Bacolod Central", lat: 10.6765, lng: 122.9509 },
  { label: "Bacolod North", lat: 10.7240, lng: 122.9600 },
  { label: "Bredco Port / Reclamation Area", lat: 10.6750, lng: 122.9360 },
  { label: "Banago Port Area", lat: 10.6950, lng: 122.9420 },
  { label: "Punta Taytay Coastal / Beach", lat: 10.5950, lng: 122.9080 },
  { label: "Estefania Commercial Area", lat: 10.6720, lng: 122.9850 },
  { label: "Granada Area", lat: 10.6800, lng: 123.0100 },
  { label: "Talisay (Zone 2 / Fisheries Ave)", lat: 10.7412, lng: 122.9678 },
  { label: "Talisay Elementary School Area", lat: 10.7405, lng: 122.9685 },
  { label: "Talisay City Plaza Area", lat: 10.7483, lng: 122.9801 },
  { label: "Silay City Heritage Zone", lat: 10.7990, lng: 122.9740 },
  { label: "E.B. Magalona Area", lat: 10.8800, lng: 122.9750 },
  { label: "Victorias City Commercial Area", lat: 10.9015, lng: 123.0705 },
  { label: "Bago Area", lat: 10.5350, lng: 122.8380 },
];

export const BACOLOD_LANDMARKS = KNOWN_AREA_LABELS;

export function getNearestAreaLabel(point: LocationPoint): string {
  if (!point || !Number.isFinite(Number(point.lat)) || !Number.isFinite(Number(point.lng))) {
    return "Bacolod Central";
  }
  const nearest = KNOWN_AREA_LABELS
    .map((area) => ({ ...area, distance: distanceKm(point, area) }))
    .sort((a, b) => a.distance - b.distance)[0];

  if (nearest && nearest.distance <= 1.8) return nearest.label;
  if (nearest && nearest.distance <= 4.0) return nearest.label;

  if (point.lat < 10.64) return "Bago Area";
  if (point.lat < 10.70) return "Bacolod South";
  if (point.lat < 10.73) return "Bacolod Central";
  if (point.lat < 10.78) return "Talisay City Area";
  if (point.lat < 10.84) return "Silay City Area";
  if (point.lat < 10.88) return "E.B. Magalona Area";
  return "Victorias City Area";
}

/**
 * Resolves a human-readable location or landmark name from coordinates or returns the customized location string.
 */
export function resolveLocationName(
  location?: string | null,
  lat?: number | null,
  lng?: number | null,
  quadrantKey?: string | null
): string {
  try {
    const raw = (location || "").trim();
    const isGeneric = !raw || raw.toLowerCase() === "live gps" || raw.toLowerCase() === "offline" || raw.toLowerCase() === "unknown" || raw.toLowerCase() === "unknown location";

    // If a real custom location name was entered by the user, preserve it
    if (!isGeneric) {
      return raw;
    }

    // If valid coordinates exist, resolve to the closest named district or landmark
    const numLat = Number(lat);
    const numLng = Number(lng);
    if (Number.isFinite(numLat) && Number.isFinite(numLng) && numLat !== 0 && numLng !== 0) {
      return getNearestAreaLabel({ lat: numLat, lng: numLng });
    }

    // If a quadrantKey exists, resolve from its centroid
    if (quadrantKey) {
      return getQuadrantLabel(quadrantKey);
    }

    return "Bacolod Central";
  } catch {
    return (location || "").trim() || "Bacolod Central";
  }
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
  const bounds = getQuadrantBounds(key);
  if (!bounds) return "Unknown Area";

  const centerLat = (bounds.minLat + bounds.maxLat) / 2;
  const centerLng = (bounds.minLng + bounds.maxLng) / 2;
  return getNearestAreaLabel({ lat: centerLat, lng: centerLng });
}

/**
 * Minimum column index (westernmost boundary) that touches land for each row (0-33).
 * Longitude starts at 122.90° E (col 0) and increases eastward by 0.01° per column (~1.1 km).
 * Boxes west of this column (col < minLandCol) are 100% open water in Guimaras Strait or Visayan Sea.
 * Every coastal seaside, port (Bredco, Banago), beach, mangrove park (Balaring, Tomongtong),
 * and coastal barangay is preserved.
 */
export const MIN_LAND_COL_BY_ROW: Record<number, number> = {
  0: 0,  // Bago / Sampinit coast touches Col 0 (122.90° E)
  1: 0,  // Punta Taytay coast touches Col 0 (122.905° E)
  2: 1,  // Sum-ag bay (Col 0 is open water in Guimaras Strait)
  3: 1,  // Sum-ag coast (Col 0 is open water)
  4: 2,  // Pahanocoy coast at 122.922° E (Cols 0-1 are open water)
  5: 2,  // Tangub coast at 122.926° E (Cols 0-1 are open water)
  6: 2,  // Singcang coast at 122.930° E (Cols 0-1 are open water)
  7: 3,  // South Reclamation / Baywalk at 122.934° E (Cols 0-2 are open water)
  8: 3,  // SM City Bacolod & Reclamation Area at 122.936° E (Cols 0-2 are open water)
  9: 3,  // Bredco Port Jetty reaches 122.936° E (Cols 0-2 are open water)
  10: 3, // Reclamation North / Mandalagan coast at 122.939° E (Cols 0-2 are open water)
  11: 3, // Banago Port at 122.9405° E (Cols 0-2 are open water)
  12: 4, // Bata coast at 122.944° E (Cols 0-3 are open water)
  13: 4, // Bata / Talisay border at 122.947° E (Cols 0-3 are open water)
  14: 4, // Talisay South at 122.950° E (Cols 0-3 are open water)
  15: 5, // Talisay coast at 122.953° E (Cols 0-4 are open water)
  16: 5, // Talisay City at 122.955° E (Cols 0-4 are open water)
  17: 5, // Talisay / Silay border at 122.957° E (Cols 0-4 are open water)
  18: 5, // Silay South at 122.958° E (Cols 0-4 are open water)
  19: 5, // Silay coast at 122.960° E (Cols 0-4 are open water)
  20: 5, // Silay coast at 122.960° E (Cols 0-4 are open water)
  21: 5, // Silay coast at 122.958° E (Cols 0-4 are open water)
  22: 5, // Silay Mambulac coast at 122.953° E (Cols 0-4 are open water)
  23: 4, // Balaring mangrove shoreline extends west to 122.948° E (Cols 0-3 are open water)
  24: 4, // Balaring Mangrove Eco-Park at 122.948° E (Cols 0-3 are open water)
  25: 4, // E.B. Magalona south shoreline at 122.948° E (Cols 0-3 are open water)
  26: 4, // E.B. Magalona coast at 122.950° E (Cols 0-3 are open water)
  27: 5, // E.B. Magalona coast at 122.952° E (Cols 0-4 are open water)
  28: 5, // E.B. Magalona coast at 122.953° E (Cols 0-4 are open water)
  29: 5, // E.B. Magalona coast at 122.954° E (Cols 0-4 are open water)
  30: 5, // Tomongtong Mangrove Trail at 122.955° E (Cols 0-4 are open water)
  31: 6, // Coastline curves eastward towards Victorias at 122.965° E (Cols 0-5 are open water)
  32: 11,// Victorias Malogo / Daan Banwa delta at 123.01° E (Cols 0-10 are open Visayan Sea)
  33: 15,// Northern Visayan Sea above Negros; land starts at 123.05° E (Cols 0-14 are open water)
};

/**
 * Check if a quadrant contains landmass or seaside area.
 * Returns false strictly for boxes that are 100% open water bodies.
 */
export function isLandmassQuadrant(keyOrRow: string | number, maybeCol?: number): boolean {
  let row: number;
  let col: number;

  if (typeof keyOrRow === "number") {
    row = keyOrRow;
    col = maybeCol ?? 0;
  } else {
    const parsed = parseQuadrantKey(keyOrRow);
    if (!parsed) return false;
    row = parsed.row;
    col = parsed.col;
  }

  const minLandCol = MIN_LAND_COL_BY_ROW[row];
  if (minLandCol === undefined) return false;
  return col >= minLandCol;
}
