import { CalculationOutput } from '../calculators/types';

/** BMI Calculator */
export function calculateBMI(weightKg: number, heightCm: number): CalculationOutput {
  const w = Math.max(0.1, weightKg);
  const h = Math.max(0.1, heightCm) / 100;
  const bmi = w / (h * h);

  let category = '';
  let color = '';
  if (bmi < 18.5) { category = 'Underweight'; color = 'Blue'; }
  else if (bmi < 25) { category = 'Normal weight'; color = 'Green'; }
  else if (bmi < 30) { category = 'Overweight'; color = 'Yellow'; }
  else if (bmi < 35) { category = 'Obese (Class I)'; color = 'Orange'; }
  else if (bmi < 40) { category = 'Obese (Class II)'; color = 'Red'; }
  else { category = 'Severely Obese (Class III)'; color = 'Dark Red'; }

  const healthyWeightMin = 18.5 * h * h;
  const healthyWeightMax = 24.9 * h * h;

  return {
    primaryResult: {
      label: 'BMI',
      value: bmi.toFixed(1),
      subtext: `Category: ${category}`,
    },
    details: [
      { label: 'BMI', value: bmi.toFixed(2), highlight: true },
      { label: 'Category', value: category, highlight: true },
      { label: 'Healthy BMI Range', value: '18.5 – 24.9' },
      { label: 'Healthy Weight for Height', value: `${(healthyWeightMin * 2.205).toFixed(1)} – ${(healthyWeightMax * 2.205).toFixed(1)} lbs  (${healthyWeightMin.toFixed(1)} – ${healthyWeightMax.toFixed(1)} kg)` },
      { label: 'BMI Prime', value: (bmi / 25).toFixed(2) },
    ],
    formula: 'BMI = Weight (kg) / [Height (m)]²',
    disclaimer: 'BMI is a screening tool, not a diagnostic measure. Consult a healthcare provider for a complete health assessment.',
  };
}

/** BMR Calculator — Mifflin-St Jeor equation */
export function calculateBMR(
  age: number,
  gender: string,
  heightCm: number,
  weightKg: number
): CalculationOutput {
  const bmr = gender === 'female'
    ? 10 * weightKg + 6.25 * heightCm - 5 * age - 161
    : 10 * weightKg + 6.25 * heightCm - 5 * age + 5;

  const harris = gender === 'female'
    ? 655.1 + 9.563 * weightKg + 1.850 * heightCm - 4.676 * age
    : 66.47 + 13.75 * weightKg + 5.003 * heightCm - 6.755 * age;

  return {
    primaryResult: {
      label: 'Basal Metabolic Rate (BMR)',
      value: `${Math.round(bmr)} Calories/day`,
      subtext: 'Mifflin-St Jeor Equation',
    },
    details: [
      { label: 'Mifflin-St Jeor BMR', value: `${Math.round(bmr)} Cal/day`, highlight: true },
      { label: 'Harris-Benedict BMR', value: `${Math.round(harris)} Cal/day` },
      { label: 'Sedentary TDEE (×1.2)', value: `${Math.round(bmr * 1.2)} Cal/day` },
      { label: 'Light Exercise TDEE (×1.375)', value: `${Math.round(bmr * 1.375)} Cal/day` },
      { label: 'Moderate Exercise TDEE (×1.55)', value: `${Math.round(bmr * 1.55)} Cal/day` },
      { label: 'Very Active TDEE (×1.725)', value: `${Math.round(bmr * 1.725)} Cal/day` },
      { label: 'Extra Active TDEE (×1.9)', value: `${Math.round(bmr * 1.9)} Cal/day` },
    ],
    formula: 'Men: BMR = 10W + 6.25H − 5A + 5 | Women: BMR = 10W + 6.25H − 5A − 161',
    disclaimer: 'These are estimates. Individual metabolism varies.',
  };
}

/** TDEE Calculator */
export function calculateTDEE(
  age: number,
  gender: string,
  heightCm: number,
  weightKg: number,
  activityLevel: number
): CalculationOutput {
  const bmr = gender === 'female'
    ? 10 * weightKg + 6.25 * heightCm - 5 * age - 161
    : 10 * weightKg + 6.25 * heightCm - 5 * age + 5;

  const tdee = bmr * activityLevel;
  const weightLoss = tdee - 500;
  const weightGain = tdee + 500;

  return {
    primaryResult: {
      label: 'Daily Calorie Need (TDEE)',
      value: `${Math.round(tdee)} Calories/day`,
      subtext: `BMR: ${Math.round(bmr)} Cal/day`,
    },
    details: [
      { label: 'BMR (at rest)', value: `${Math.round(bmr)} Cal/day` },
      { label: 'TDEE (maintenance)', value: `${Math.round(tdee)} Cal/day`, highlight: true },
      { label: 'Weight Loss (−500 Cal)', value: `${Math.round(weightLoss)} Cal/day` },
      { label: 'Weight Gain (+500 Cal)', value: `${Math.round(weightGain)} Cal/day` },
      { label: 'Mild Weight Loss (−250)', value: `${Math.round(tdee - 250)} Cal/day` },
    ],
    formula: 'TDEE = BMR × Activity Multiplier',
    disclaimer: 'TDEE is an estimate. Actual needs vary by individual.',
  };
}

/** Calorie Burned Calculator — MET-based */
export function calculateCaloriesBurned(
  weightKg: number,
  met: number,
  durationMinutes: number
): CalculationOutput {
  const calories = met * weightKg * (durationMinutes / 60);

  return {
    primaryResult: {
      label: 'Calories Burned',
      value: `${Math.round(calories)} Cal`,
    },
    details: [
      { label: 'Weight', value: `${weightKg} kg` },
      { label: 'MET Value', value: met.toFixed(1) },
      { label: 'Duration', value: `${durationMinutes} min` },
      { label: 'Calories Burned', value: `${Math.round(calories)} Cal`, highlight: true },
    ],
    formula: 'Calories = MET × Weight(kg) × Time(hr)',
    disclaimer: 'Calorie burn estimates vary by individual fitness and conditions.',
  };
}

/** Macro Calculator */
export function calculateMacros(
  dailyCalories: number,
  goal: 'maintain' | 'cut' | 'bulk' | 'custom' = 'maintain',
  customProteinPct = 30,
  customCarbPct = 40,
  customFatPct = 30
): CalculationOutput {
  let proteinPct: number, carbPct: number, fatPct: number;

  if (goal === 'cut') { proteinPct = 40; carbPct = 30; fatPct = 30; }
  else if (goal === 'bulk') { proteinPct = 25; carbPct = 50; fatPct = 25; }
  else if (goal === 'custom') { proteinPct = customProteinPct; carbPct = customCarbPct; fatPct = customFatPct; }
  else { proteinPct = 30; carbPct = 40; fatPct = 30; }

  const proteinCal = dailyCalories * (proteinPct / 100);
  const carbCal = dailyCalories * (carbPct / 100);
  const fatCal = dailyCalories * (fatPct / 100);

  const proteinG = proteinCal / 4;
  const carbG = carbCal / 4;
  const fatG = fatCal / 9;

  return {
    primaryResult: {
      label: 'Daily Protein Target',
      value: `${Math.round(proteinG)}g protein`,
      subtext: `${Math.round(carbG)}g carbs · ${Math.round(fatG)}g fat`,
    },
    details: [
      { label: 'Total Calories', value: `${dailyCalories} Cal` },
      { label: `Protein (${proteinPct}%)`, value: `${Math.round(proteinG)}g (${Math.round(proteinCal)} Cal)`, highlight: true },
      { label: `Carbs (${carbPct}%)`, value: `${Math.round(carbG)}g (${Math.round(carbCal)} Cal)`, highlight: true },
      { label: `Fat (${fatPct}%)`, value: `${Math.round(fatG)}g (${Math.round(fatCal)} Cal)`, highlight: true },
    ],
    formula: 'Protein & Carbs = 4 Cal/g | Fat = 9 Cal/g',
    disclaimer: 'Macro needs vary. Consult a registered dietitian for personalized advice.',
  };
}

/** Body Fat Calculator — U.S. Navy Method */
export function calculateBodyFat(
  gender: string,
  heightCm: number,
  neckCm: number,
  waistCm: number,
  hipCm = 0
): CalculationOutput {
  const h = heightCm;
  const n = neckCm;
  const w = waistCm;
  const hip = hipCm;

  let bf: number;
  if (gender === 'female') {
    bf = 163.205 * Math.log10(w + hip - n) - 97.684 * Math.log10(h) - 78.387;
  } else {
    bf = 86.010 * Math.log10(w - n) - 70.041 * Math.log10(h) + 36.76;
  }
  bf = Math.max(0, Math.min(100, bf));

  const weightKg = 70; // placeholder for mass breakdown
  const leanMassPct = 100 - bf;

  let category = '';
  if (gender === 'male') {
    if (bf < 6) category = 'Essential Fat';
    else if (bf < 14) category = 'Athletes';
    else if (bf < 18) category = 'Fitness';
    else if (bf < 25) category = 'Average';
    else category = 'Obese';
  } else {
    if (bf < 14) category = 'Essential Fat';
    else if (bf < 21) category = 'Athletes';
    else if (bf < 25) category = 'Fitness';
    else if (bf < 32) category = 'Average';
    else category = 'Obese';
  }

  return {
    primaryResult: {
      label: 'Body Fat Percentage',
      value: `${bf.toFixed(1)}%`,
      subtext: `Category: ${category}`,
    },
    details: [
      { label: 'Body Fat %', value: `${bf.toFixed(2)}%`, highlight: true },
      { label: 'Category', value: category },
      { label: 'Lean Mass %', value: `${leanMassPct.toFixed(1)}%` },
    ],
    formula: 'U.S. Navy Method: Male: 86.01×log₁₀(waist−neck)−70.041×log₁₀(height)+36.76',
    disclaimer: 'Body fat estimates are not clinical measurements. Results can vary based on measurement accuracy.',
  };
}

/** Ideal Weight Calculator */
export function calculateIdealWeight(heightCm: number, gender: string): CalculationOutput {
  const hIn = heightCm / 2.54;
  const hOver5ft = Math.max(0, hIn - 60);

  // Devine Formula (most common clinical reference)
  const devineKg = gender === 'female'
    ? 45.5 + 2.3 * hOver5ft
    : 50 + 2.3 * hOver5ft;
  const devineKgMin = devineKg * 0.90;
  const devineKgMax = devineKg * 1.10;

  // Robinson Formula
  const robinsonKg = gender === 'female'
    ? 49 + 1.7 * hOver5ft
    : 52 + 1.9 * hOver5ft;

  // Miller Formula
  const millerKg = gender === 'female'
    ? 53.1 + 1.36 * hOver5ft
    : 56.2 + 1.41 * hOver5ft;

  // BMI-based healthy range
  const hM = heightCm / 100;
  const bmiMin = 18.5 * hM * hM;
  const bmiMax = 24.9 * hM * hM;

  return {
    primaryResult: {
      label: 'Ideal Body Weight (Devine)',
      value: `${devineKg.toFixed(1)} kg  (${(devineKg * 2.205).toFixed(1)} lbs)`,
      subtext: `Healthy range: ${bmiMin.toFixed(1)} – ${bmiMax.toFixed(1)} kg`,
    },
    details: [
      { label: 'Devine Formula', value: `${devineKg.toFixed(1)} kg (${(devineKg * 2.205).toFixed(1)} lbs)`, highlight: true },
      { label: 'Robinson Formula', value: `${robinsonKg.toFixed(1)} kg (${(robinsonKg * 2.205).toFixed(1)} lbs)` },
      { label: 'Miller Formula', value: `${millerKg.toFixed(1)} kg (${(millerKg * 2.205).toFixed(1)} lbs)` },
      { label: 'Healthy BMI Weight Range', value: `${bmiMin.toFixed(1)} – ${bmiMax.toFixed(1)} kg` },
    ],
    formula: 'Devine: Male = 50 + 2.3 × (Height(in) − 60) | Female = 45.5 + 2.3 × (Height(in) − 60)',
    disclaimer: 'Ideal weight formulas are population-based estimates and do not account for body composition.',
  };
}

/** One Rep Max Calculator */
export function calculateOneRepMax(weight: number, reps: number): CalculationOutput {
  const epley = weight * (1 + reps / 30);
  const brzycki = weight * (36 / (37 - reps));
  const lombardi = weight * Math.pow(reps, 0.1);
  const oConner = weight * (1 + reps / 40);
  const avg = (epley + brzycki + lombardi + oConner) / 4;

  const tableHeaders = ['% of 1RM', 'Weight', 'Reps'];
  const tableRows = [100, 95, 90, 85, 80, 75, 70, 65, 60].map(pct => ({
    '% of 1RM': `${pct}%`,
    'Weight': `${(avg * pct / 100).toFixed(1)} lbs`,
    'Reps': pct === 100 ? '1' : pct >= 95 ? '2-3' : pct >= 90 ? '4-5' : pct >= 85 ? '5-6' : pct >= 80 ? '7-8' : pct >= 75 ? '9-10' : pct >= 70 ? '11-12' : '13-15',
  }));

  return {
    primaryResult: {
      label: 'Estimated One Rep Max',
      value: `${avg.toFixed(1)} lbs`,
      subtext: 'Average of 4 formulas',
    },
    details: [
      { label: 'Epley Formula', value: `${epley.toFixed(1)} lbs` },
      { label: 'Brzycki Formula', value: `${brzycki.toFixed(1)} lbs` },
      { label: 'Lombardi Formula', value: `${lombardi.toFixed(1)} lbs` },
      { label: "O'Conner Formula", value: `${oConner.toFixed(1)} lbs` },
      { label: 'Average Estimate', value: `${avg.toFixed(1)} lbs`, highlight: true },
    ],
    tableHeaders,
    tableRows,
    formula: 'Epley: 1RM = w × (1 + r/30)  |  Brzycki: 1RM = w × 36/(37−r)',
    disclaimer: '1RM estimates are projections. Always train safely with a spotter.',
  };
}

/** Target Heart Rate Calculator — Karvonen Method */
export function calculateTargetHeartRate(age: number, restingHR: number, intensity: number): CalculationOutput {
  const maxHR = 220 - age;
  const hrReserve = maxHR - restingHR;
  const targetHR = Math.round(restingHR + hrReserve * (intensity / 100));

  const zones = [
    { name: 'Zone 1 — Recovery', min: Math.round(restingHR + hrReserve * 0.50), max: Math.round(restingHR + hrReserve * 0.60) },
    { name: 'Zone 2 — Aerobic Base', min: Math.round(restingHR + hrReserve * 0.60), max: Math.round(restingHR + hrReserve * 0.70) },
    { name: 'Zone 3 — Aerobic', min: Math.round(restingHR + hrReserve * 0.70), max: Math.round(restingHR + hrReserve * 0.80) },
    { name: 'Zone 4 — Threshold', min: Math.round(restingHR + hrReserve * 0.80), max: Math.round(restingHR + hrReserve * 0.90) },
    { name: 'Zone 5 — Max', min: Math.round(restingHR + hrReserve * 0.90), max: maxHR },
  ];

  const tableHeaders = ['Zone', 'BPM Range'];
  const tableRows = zones.map(z => ({ 'Zone': z.name, 'BPM Range': `${z.min} – ${z.max} bpm` }));

  return {
    primaryResult: {
      label: `Target Heart Rate (${intensity}% intensity)`,
      value: `${targetHR} bpm`,
      subtext: `Max HR: ${maxHR} bpm`,
    },
    details: [
      { label: 'Age', value: String(age) },
      { label: 'Estimated Max HR (220−age)', value: `${maxHR} bpm` },
      { label: 'Resting HR', value: `${restingHR} bpm` },
      { label: 'HR Reserve', value: `${hrReserve} bpm` },
      { label: `Target HR (${intensity}%)`, value: `${targetHR} bpm`, highlight: true },
    ],
    tableHeaders,
    tableRows,
    formula: 'Target HR = Resting HR + (Max HR − Resting HR) × Intensity%',
    disclaimer: 'Consult a physician before starting a new exercise program.',
  };
}

/** Lean Body Mass Calculator */
export function calculateLBM(weightKg: number, bodyFatPct: number): CalculationOutput {
  const fatMass = weightKg * (bodyFatPct / 100);
  const lbm = weightKg - fatMass;

  return {
    primaryResult: {
      label: 'Lean Body Mass',
      value: `${lbm.toFixed(1)} kg  (${(lbm * 2.205).toFixed(1)} lbs)`,
    },
    details: [
      { label: 'Total Weight', value: `${weightKg} kg` },
      { label: 'Body Fat %', value: `${bodyFatPct}%` },
      { label: 'Fat Mass', value: `${fatMass.toFixed(1)} kg (${(fatMass * 2.205).toFixed(1)} lbs)` },
      { label: 'Lean Body Mass', value: `${lbm.toFixed(1)} kg (${(lbm * 2.205).toFixed(1)} lbs)`, highlight: true },
    ],
    formula: 'LBM = Total Weight × (1 − Body Fat %)',
    disclaimer: 'LBM estimates depend on the accuracy of body fat percentage input.',
  };
}

/** Pace Calculator */
export function calculatePace(
  mode: 'pace' | 'time' | 'distance',
  distanceKm: number,
  totalSeconds: number,
  paceSecsPerKm: number
): CalculationOutput {
  let computedDist = distanceKm;
  let computedTime = totalSeconds;
  let computedPace = paceSecsPerKm;

  if (mode === 'pace') {
    if (distanceKm > 0 && totalSeconds > 0) computedPace = totalSeconds / distanceKm;
  } else if (mode === 'time') {
    if (distanceKm > 0 && paceSecsPerKm > 0) computedTime = distanceKm * paceSecsPerKm;
  } else {
    if (totalSeconds > 0 && paceSecsPerKm > 0) computedDist = totalSeconds / paceSecsPerKm;
  }

  const paceMin = Math.floor(computedPace / 60);
  const paceSec = Math.round(computedPace % 60);
  const timeHr = Math.floor(computedTime / 3600);
  const timeMin = Math.floor((computedTime % 3600) / 60);
  const timeSec = Math.round(computedTime % 60);
  const speedKph = computedDist / (computedTime / 3600);
  const speedMph = speedKph / 1.60934;
  const paceMile = computedPace * 1.60934;
  const paceMileMin = Math.floor(paceMile / 60);
  const paceMileSec = Math.round(paceMile % 60);

  return {
    primaryResult: {
      label: 'Pace (per km)',
      value: `${paceMin}:${String(paceSec).padStart(2, '0')} /km`,
      subtext: `Speed: ${speedKph.toFixed(2)} km/h`,
    },
    details: [
      { label: 'Distance', value: `${computedDist.toFixed(2)} km  (${(computedDist / 1.60934).toFixed(2)} mi)` },
      { label: 'Total Time', value: `${timeHr}h ${timeMin}m ${timeSec}s` },
      { label: 'Pace per km', value: `${paceMin}:${String(paceSec).padStart(2, '0')} min/km`, highlight: true },
      { label: 'Pace per mile', value: `${paceMileMin}:${String(paceMileSec).padStart(2, '0')} min/mi` },
      { label: 'Speed', value: `${speedKph.toFixed(2)} km/h  (${speedMph.toFixed(2)} mph)` },
    ],
    formula: 'Pace = Time / Distance  |  Speed = Distance / Time',
  };
}

/** BAC Calculator — Widmark Formula */
export function calculateBAC(
  drinks: number,
  drinkOz: number,
  abvPct: number,
  weightLbs: number,
  gender: string,
  hoursElapsed: number
): CalculationOutput {
  const r = gender === 'female' ? 0.55 : 0.68;
  const alcoholGrams = drinks * drinkOz * 29.5735 * (abvPct / 100) * 0.789;
  const weightG = weightLbs * 453.592;
  const bac = (alcoholGrams / (weightG * r)) * 100;
  const bacAfterTime = Math.max(0, bac - 0.015 * hoursElapsed);

  let effect = '';
  if (bacAfterTime < 0.02) effect = 'Little to no effect';
  else if (bacAfterTime < 0.05) effect = 'Mild impairment, relaxation';
  else if (bacAfterTime < 0.08) effect = 'Reduced coordination, judgment impaired';
  else if (bacAfterTime < 0.15) effect = 'Legally drunk in most jurisdictions, significant impairment';
  else if (bacAfterTime < 0.30) effect = 'Severe impairment, danger of passing out';
  else effect = 'Life-threatening, risk of alcohol poisoning';

  return {
    primaryResult: {
      label: 'Blood Alcohol Content (BAC)',
      value: `${bacAfterTime.toFixed(3)}%`,
      subtext: effect,
    },
    details: [
      { label: 'BAC (immediately)', value: `${bac.toFixed(3)}%` },
      { label: 'BAC (after time elapsed)', value: `${bacAfterTime.toFixed(3)}%`, highlight: true },
      { label: 'Alcohol metabolized/hr', value: '0.015%' },
      { label: 'Hours to sober (BAC=0)', value: `~${(bac / 0.015).toFixed(1)} hrs` },
      { label: 'Legal limit (US)', value: '0.08%' },
      { label: 'Effect', value: effect },
    ],
    formula: 'BAC = (Alcohol (g) / (Weight (g) × r)) × 100   |   r = 0.68 (male), 0.55 (female)',
    disclaimer: 'This calculator provides estimates only. Never drive after drinking. Consult a physician.',
  };
}

/** Body Surface Area Calculator */
export function calculateBSA(heightCm: number, weightKg: number): CalculationOutput {
  const dubois = 0.007184 * Math.pow(heightCm, 0.725) * Math.pow(weightKg, 0.425);
  const mosteller = Math.sqrt((heightCm * weightKg) / 3600);
  const haycock = 0.024265 * Math.pow(heightCm, 0.3964) * Math.pow(weightKg, 0.5378);

  return {
    primaryResult: {
      label: 'BSA (Du Bois)',
      value: `${dubois.toFixed(3)} m²`,
    },
    details: [
      { label: "Du Bois & Du Bois", value: `${dubois.toFixed(4)} m²`, highlight: true },
      { label: 'Mosteller', value: `${mosteller.toFixed(4)} m²` },
      { label: 'Haycock et al.', value: `${haycock.toFixed(4)} m²` },
    ],
    formula: "Du Bois: BSA = 0.007184 × Height^0.725 × Weight^0.425",
    disclaimer: 'BSA calculations are used in clinical settings. This is an informational estimate only.',
  };
}

/** Protein Calculator */
export function calculateProtein(
  weightKg: number,
  activityLevel: 'sedentary' | 'moderate' | 'active' | 'athlete',
  goal: 'maintain' | 'loss' | 'gain'
): CalculationOutput {
  let multiplier = 0.8;
  if (activityLevel === 'moderate') multiplier = 1.2;
  else if (activityLevel === 'active') multiplier = 1.6;
  else if (activityLevel === 'athlete') multiplier = 2.0;
  if (goal === 'loss') multiplier += 0.2;
  else if (goal === 'gain') multiplier += 0.3;

  const proteinG = weightKg * multiplier;
  const calories = proteinG * 4;

  return {
    primaryResult: {
      label: 'Daily Protein Intake',
      value: `${Math.round(proteinG)}g`,
      subtext: `≈ ${Math.round(calories)} Calories from protein`,
    },
    details: [
      { label: 'Body Weight', value: `${weightKg} kg` },
      { label: 'Protein Multiplier', value: `${multiplier} g/kg` },
      { label: 'Daily Protein', value: `${Math.round(proteinG)}g`, highlight: true },
      { label: 'Calories from Protein', value: `${Math.round(calories)} Cal` },
      { label: 'Min (DRI sedentary)', value: `${Math.round(weightKg * 0.8)}g` },
      { label: 'Max (athlete)', value: `${Math.round(weightKg * 2.2)}g` },
    ],
    formula: 'Protein (g) = Weight (kg) × Multiplier (g/kg)',
    disclaimer: 'Protein needs vary. Consult a registered dietitian for personalized recommendations.',
  };
}

/** GFR Calculator — CKD-EPI equation */
export function calculateGFR(
  creatinine: number,
  age: number,
  gender: string,
  race: 'black' | 'other' = 'other'
): CalculationOutput {
  const isFemale = gender === 'female';
  const isBlack = race === 'black';

  let gfr: number;
  const k = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.329 : -0.411;
  const sexFactor = isFemale ? 1.018 : 1.0;
  const raceFactor = isBlack ? 1.159 : 1.0;

  const ratio = creatinine / k;
  const expA = Math.min(ratio, 1) ** alpha;
  const expB = Math.max(ratio, 1) ** -1.209;

  gfr = 141 * expA * expB * Math.pow(0.993, age) * sexFactor * raceFactor;
  gfr = Math.round(gfr);

  let stage = '';
  if (gfr >= 90) stage = 'Stage G1 — Normal or High';
  else if (gfr >= 60) stage = 'Stage G2 — Mildly Decreased';
  else if (gfr >= 45) stage = 'Stage G3a — Mild-Moderate Decrease';
  else if (gfr >= 30) stage = 'Stage G3b — Moderate-Severe Decrease';
  else if (gfr >= 15) stage = 'Stage G4 — Severely Decreased';
  else stage = 'Stage G5 — Kidney Failure';

  return {
    primaryResult: {
      label: 'Estimated GFR (eGFR)',
      value: `${gfr} mL/min/1.73m²`,
      subtext: stage,
    },
    details: [
      { label: 'eGFR', value: `${gfr} mL/min/1.73m²`, highlight: true },
      { label: 'CKD Stage', value: stage },
      { label: 'Equation Used', value: 'CKD-EPI 2009' },
      { label: 'Normal Range', value: '≥ 90 mL/min/1.73m²' },
    ],
    formula: 'CKD-EPI 2009 equation (KDIGO guidelines)',
    disclaimer: 'eGFR is a clinical screening value. This is not a medical diagnosis. Consult a nephrologist.',
  };
}

/** Water Intake Calculator */
export function calculateWaterIntake(
  weightKg: number,
  activityLevel: number,
  climate: string
): CalculationOutput {
  const w = Math.max(1, weightKg);
  // Base: 30-35 mL per kg body weight
  let baseMl = w * 33;
  // Activity adjustment
  baseMl *= activityLevel; // 1.0 to 1.9
  // Climate adjustment
  if (climate === 'hot') baseMl *= 1.15;
  else if (climate === 'humid') baseMl *= 1.10;

  const liters = baseMl / 1000;
  const cups = liters * 4.227;
  const ounces = liters * 33.814;

  return {
    primaryResult: {
      label: 'Daily Water Intake',
      value: `${liters.toFixed(1)} liters`,
      subtext: `≈ ${Math.round(cups)} cups / ${Math.round(ounces)} fl oz per day`,
    },
    details: [
      { label: 'Recommended Intake', value: `${liters.toFixed(2)} L / day`, highlight: true },
      { label: 'In Cups (8 oz)', value: `${Math.round(cups)} cups` },
      { label: 'In Fluid Ounces', value: `${Math.round(ounces)} fl oz` },
      { label: 'In Milliliters', value: `${Math.round(baseMl)} mL` },
      { label: 'Body Weight', value: `${w.toFixed(1)} kg (${(w * 2.205).toFixed(1)} lbs)` },
      { label: 'Base Calculation', value: '33 mL per kg body weight' },
    ],
    formula: 'Water (mL) = Body Weight (kg) × 33 × Activity Multiplier × Climate Factor',
    disclaimer: 'Water needs vary by individual. Factors include diet, medications, and health conditions. Consult your doctor for personalized guidance.',
  };
}

/** Pregnancy Due Date Calculator */
export function calculateDueDate(
  lmpDateStr: string,
  cycleLength: number
): CalculationOutput {
  const lmp = new Date(lmpDateStr);
  if (isNaN(lmp.getTime())) {
    return {
      primaryResult: { label: 'Due Date', value: 'Invalid date' },
      error: 'Please enter a valid date for your last menstrual period.',
    };
  }

  const cycle = Math.max(21, Math.min(45, cycleLength || 28));
  const ovulationAdjust = cycle - 28; // Adjust for non-28-day cycles

  // Naegele's rule: LMP + 280 days, adjusted for cycle length
  const dueDateMs = lmp.getTime() + (280 + ovulationAdjust) * 86400000;
  const dueDate = new Date(dueDateMs);

  const today = new Date();
  const gestationalDays = Math.floor((today.getTime() - lmp.getTime()) / 86400000);
  const gestationalWeeks = Math.floor(gestationalDays / 7);
  const gestationalRemainder = gestationalDays % 7;
  const daysRemaining = Math.max(0, Math.floor((dueDateMs - today.getTime()) / 86400000));
  const trimester = gestationalWeeks < 13 ? '1st Trimester' : gestationalWeeks < 27 ? '2nd Trimester' : '3rd Trimester';

  // Conception estimate
  const conceptionDate = new Date(lmp.getTime() + (14 + ovulationAdjust) * 86400000);

  const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return {
    primaryResult: {
      label: 'Estimated Due Date',
      value: fmt(dueDate),
      subtext: `${daysRemaining} days remaining`,
    },
    details: [
      { label: 'Due Date', value: fmt(dueDate), highlight: true },
      { label: 'Current Gestational Age', value: `${gestationalWeeks} weeks, ${gestationalRemainder} days`, highlight: true },
      { label: 'Trimester', value: trimester },
      { label: 'Est. Conception Date', value: fmt(conceptionDate) },
      { label: 'Last Menstrual Period', value: fmt(lmp) },
      { label: 'Cycle Length Used', value: `${cycle} days` },
      { label: 'Days Remaining', value: `${daysRemaining}` },
    ],
    formula: "Naegele's Rule: Due Date = LMP + 280 days (adjusted for cycle length)",
    disclaimer: 'Only 5% of babies are born on their exact due date. This is an estimate. Consult your OB-GYN for accurate dating.',
  };
}

/** Sleep Calculator */
export function calculateSleep(
  wakeUpTimeStr: string,
  mode: string
): CalculationOutput {
  // Parse wake up time (HH:MM format)
  const parts = wakeUpTimeStr.split(':');
  let wakeHour = parseInt(parts[0] || '7', 10);
  let wakeMin = parseInt(parts[1] || '0', 10);
  if (isNaN(wakeHour)) wakeHour = 7;
  if (isNaN(wakeMin)) wakeMin = 0;

  const wakeMinutes = wakeHour * 60 + wakeMin;
  const fallAsleepTime = 14; // Average time to fall asleep in minutes
  const cycleLength = 90; // One sleep cycle = 90 minutes

  const formatTime = (totalMin: number) => {
    let m = ((totalMin % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    const mm = m % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${mm.toString().padStart(2, '0')} ${period}`;
  };

  if (mode === 'bedtime') {
    // Calculate bedtimes for 4, 5, 6, or 7 sleep cycles
    const bedtimes = [6, 5, 4, 3].map(cycles => {
      const sleepMinutes = cycles * cycleLength;
      const bedtime = wakeMinutes - sleepMinutes - fallAsleepTime;
      return {
        cycles,
        hours: (cycles * cycleLength) / 60,
        time: formatTime(bedtime),
      };
    });

    return {
      primaryResult: {
        label: 'Best Bedtime (6 cycles)',
        value: bedtimes[0].time,
        subtext: `For 9 hours of sleep, fall asleep by ${bedtimes[0].time}`,
      },
      details: [
        { label: 'Wake-up Time', value: formatTime(wakeMinutes) },
        ...bedtimes.map(b => ({
          label: `${b.cycles} cycles (${b.hours}h sleep)`,
          value: b.time,
          highlight: b.cycles === 6 || b.cycles === 5,
        })),
        { label: 'Sleep Cycle Length', value: '90 minutes' },
        { label: 'Fall Asleep Time', value: `~${fallAsleepTime} minutes` },
        { label: 'Recommended', value: '5–6 cycles (7.5–9 hours)' },
      ],
      formula: 'Bedtime = Wake Time − (Cycles × 90 min) − 14 min fall-asleep time',
    };
  } else {
    // Calculate wake-up times from now-ish bedtime
    const bedMinutes = wakeMinutes; // Reuse the input as bedtime in this mode
    const wakeups = [3, 4, 5, 6].map(cycles => {
      const sleepMinutes = cycles * cycleLength;
      const wakeUp = bedMinutes + sleepMinutes + fallAsleepTime;
      return {
        cycles,
        hours: (cycles * cycleLength) / 60,
        time: formatTime(wakeUp),
      };
    });

    return {
      primaryResult: {
        label: 'Best Wake-up (6 cycles)',
        value: wakeups[3].time,
        subtext: `After 9 hours of sleep`,
      },
      details: [
        { label: 'Bedtime', value: formatTime(bedMinutes) },
        ...wakeups.map(w => ({
          label: `${w.cycles} cycles (${w.hours}h sleep)`,
          value: w.time,
          highlight: w.cycles === 6 || w.cycles === 5,
        })),
        { label: 'Sleep Cycle Length', value: '90 minutes' },
        { label: 'Recommended', value: '5–6 cycles (7.5–9 hours)' },
      ],
      formula: 'Wake Time = Bedtime + (Cycles × 90 min) + 14 min fall-asleep time',
    };
  }
}

/** Waist-to-Hip Ratio Calculator */
export function calculateWaistToHip(
  waist: number,
  hip: number,
  gender: string
): CalculationOutput {
  const w = Math.max(0.1, waist);
  const h = Math.max(0.1, hip);
  const ratio = w / h;

  let risk: string;
  if (gender === 'male') {
    if (ratio < 0.90) risk = 'Low Risk';
    else if (ratio < 0.95) risk = 'Moderate Risk';
    else risk = 'High Risk';
  } else {
    if (ratio < 0.80) risk = 'Low Risk';
    else if (ratio < 0.85) risk = 'Moderate Risk';
    else risk = 'High Risk';
  }

  return {
    primaryResult: {
      label: 'Waist-to-Hip Ratio',
      value: ratio.toFixed(3),
      subtext: `Health Risk: ${risk}`,
    },
    details: [
      { label: 'WHR', value: ratio.toFixed(3), highlight: true },
      { label: 'Health Risk', value: risk, highlight: true },
      { label: 'Waist Circumference', value: `${w.toFixed(1)} cm (${(w / 2.54).toFixed(1)} in)` },
      { label: 'Hip Circumference', value: `${h.toFixed(1)} cm (${(h / 2.54).toFixed(1)} in)` },
      { label: 'Low Risk (Male)', value: '< 0.90' },
      { label: 'Low Risk (Female)', value: '< 0.80' },
    ],
    formula: 'WHR = Waist Circumference / Hip Circumference',
    disclaimer: 'WHR is one indicator of metabolic health risk. Consult a healthcare provider for a complete assessment.',
  };
}

/** VO2 Max Estimator (Cooper Test) */
export function calculateVO2Max(
  distanceKm: number,
  testType: string,
  age: number
): CalculationOutput {
  let vo2max: number;
  let method: string;

  if (testType === 'cooper') {
    // Cooper 12-minute run test
    const d = Math.max(0, distanceKm);
    vo2max = (d * 1000 - 504.9) / 44.73;
    method = 'Cooper 12-Minute Run Test';
  } else {
    // Uth-Sørensen-Overgaard-Pedersen estimation from resting/max HR
    const maxHR = distanceKm; // reuse field for maxHR
    const restHR = age; // reuse field for restHR
    vo2max = 15.3 * (maxHR / restHR);
    method = 'Heart Rate Ratio Method (Uth et al.)';
  }

  vo2max = Math.max(0, vo2max);

  let fitnessLevel: string;
  if (vo2max >= 60) fitnessLevel = 'Superior';
  else if (vo2max >= 52) fitnessLevel = 'Excellent';
  else if (vo2max >= 43) fitnessLevel = 'Good';
  else if (vo2max >= 34) fitnessLevel = 'Fair';
  else if (vo2max >= 25) fitnessLevel = 'Poor';
  else fitnessLevel = 'Very Poor';

  return {
    primaryResult: {
      label: 'Estimated VO₂ Max',
      value: `${vo2max.toFixed(1)} mL/kg/min`,
      subtext: `Fitness Level: ${fitnessLevel}`,
    },
    details: [
      { label: 'VO₂ Max', value: `${vo2max.toFixed(1)} mL/kg/min`, highlight: true },
      { label: 'Fitness Level', value: fitnessLevel, highlight: true },
      { label: 'Estimation Method', value: method },
      { label: 'Superior', value: '≥ 60 mL/kg/min' },
      { label: 'Excellent', value: '52–59 mL/kg/min' },
      { label: 'Good', value: '43–51 mL/kg/min' },
      { label: 'Fair', value: '34–42 mL/kg/min' },
      { label: 'Poor', value: '< 34 mL/kg/min' },
    ],
    formula: testType === 'cooper'
      ? 'VO₂ max = (Distance in meters − 504.9) / 44.73'
      : 'VO₂ max = 15.3 × (HRmax / HRrest)',
    disclaimer: 'This is an estimate. Lab-based VO₂ max testing provides the most accurate results.',
  };
}
