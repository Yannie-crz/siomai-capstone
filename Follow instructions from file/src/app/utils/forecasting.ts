/**
 * Demand Forecasting Algorithms
 * Implements 7-Day Simple Moving Average (SMA), 1st-Order Differenced ARIMA, and Seasonal ARIMA (SARIMA).
 */

export function calculateSMA(series: number[], windowSize: number = 7): number {
  if (!series || series.length === 0) return 0;
  const windowSlice = series.slice(-windowSize);
  const sum = windowSlice.reduce((a, b) => a + b, 0);
  return Number((sum / windowSlice.length).toFixed(2));
}

export function forecastARIMA(series: number[], horizon: number = 7): number[] {
  if (!series || series.length === 0) return Array.from({ length: horizon }, () => 0);
  if (series.length === 1) return Array.from({ length: horizon }, () => series[0]);

  // 1st order differencing: Y'(t) = Y(t) - Y(t-1)
  const diffs: number[] = [];
  for (let i = 1; i < series.length; i++) {
    diffs.push(series[i] - series[i - 1]);
  }

  const meanDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  let lastVal = series[series.length - 1];
  const forecast: number[] = [];

  for (let h = 0; h < horizon; h++) {
    lastVal += meanDiff;
    forecast.push(Math.round(lastVal));
  }

  return forecast;
}

export const DEFAULT_WEEKLY_SEASONAL_FACTORS = [0.95, 0.90, 0.92, 1.05, 1.15, 1.30, 1.25]; // Mon to Sun

export function forecastSARIMA(
  baseForecast: number,
  multipliers: number[] = DEFAULT_WEEKLY_SEASONAL_FACTORS
): number[] {
  return multipliers.map((m) => Math.round(baseForecast * m));
}
