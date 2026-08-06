/**
 * Deterministic image-based estimator formulas — kept separate from the
 * presentation so they can be tested in isolation. No API calls, no image
 * uploads, no currency conversion.
 */

import { VALUE_ESTIMATOR_CONFIG } from "./config";

type Config = typeof VALUE_ESTIMATOR_CONFIG;
export type OutputOption = Config["outputs"][number];
export type ComplexityOption = Config["complexity"][number];

export type EstimatorInputs = {
  output: OutputOption;
  complexityMultiplier: number;
  revisionRounds: number;
  outputsPerMonth: number;
  hourlyTeamCost: number;
  outsideCostPerOutput: number;
};

export type EstimatorResults = {
  traditionalLow: number;
  traditionalHigh: number;
  opificaLow: number;
  opificaHigh: number;
  recoveredLowPerOutput: number;
  recoveredHighPerOutput: number;
  monthlyRecoveredLow: number;
  monthlyRecoveredHigh: number;
  monthlyCapacityValueLow: number;
  monthlyCapacityValueHigh: number;
  monthlyOutsideSpendAffected: number;
};

/** Clamp a value into [min, max], falling back to `fallback` when not finite. */
export function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** 0 revisions → 0.9, 1 → 1.0, each additional +0.15, capped at 1.6. */
export function revisionMultiplier(rounds: number): number {
  const { zero, one, extraStep, cap } = VALUE_ESTIMATOR_CONFIG.revision;
  if (!Number.isFinite(rounds) || rounds <= 0) return zero;
  return Math.min(cap, one + (Math.floor(rounds) - 1) * extraStep);
}

export function computeEstimate(inputs: EstimatorInputs): EstimatorResults {
  const m = inputs.complexityMultiplier * revisionMultiplier(inputs.revisionRounds);
  const { output } = inputs;

  const traditionalLow = output.traditionalLow * m;
  const traditionalHigh = output.traditionalHigh * m;
  const opificaLow = output.opificaLow * m;
  const opificaHigh = output.opificaHigh * m;

  const recoveredLowPerOutput = Math.max(0, traditionalLow - opificaHigh);
  const recoveredHighPerOutput = Math.max(0, traditionalHigh - opificaLow);

  const monthlyRecoveredLow = recoveredLowPerOutput * inputs.outputsPerMonth;
  const monthlyRecoveredHigh = recoveredHighPerOutput * inputs.outputsPerMonth;

  return {
    traditionalLow,
    traditionalHigh,
    opificaLow,
    opificaHigh,
    recoveredLowPerOutput,
    recoveredHighPerOutput,
    monthlyRecoveredLow,
    monthlyRecoveredHigh,
    monthlyCapacityValueLow: monthlyRecoveredLow * inputs.hourlyTeamCost,
    monthlyCapacityValueHigh: monthlyRecoveredHigh * inputs.hourlyTeamCost,
    monthlyOutsideSpendAffected: inputs.outsideCostPerOutput * inputs.outputsPerMonth,
  };
}

/** Hours: round to one decimal only when necessary. */
export function formatHours(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded)
    ? rounded.toLocaleString("en-US")
    : rounded.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Hour range, e.g. "3.3–7.8". */
export function formatHourRange(low: number, high: number): string {
  return `${formatHours(low)}–${formatHours(high)}`;
}

/** Currency: whole units with locale-safe thousands separators. */
export function formatCurrency(value: number, symbol: string): string {
  if (!Number.isFinite(value)) return `${symbol}0`;
  return `${symbol}${Math.round(value).toLocaleString("en-US")}`;
}

/** Validate an image file for the estimator uploader. Returns an error string or null. */
export function validateImageFile(file: { type: string; size: number }): string | null {
  const { acceptedTypes, maxBytes } = VALUE_ESTIMATOR_CONFIG.upload;
  if (!(acceptedTypes as readonly string[]).includes(file.type)) {
    return "That format is not supported. Please use a JPG, PNG or WebP image.";
  }
  if (file.size > maxBytes) {
    return "That file is larger than 10 MB. Please choose a smaller image.";
  }
  return null;
}
