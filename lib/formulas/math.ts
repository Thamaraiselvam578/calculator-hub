import { CalculationOutput } from '../calculators/types';

/** Descriptive Statistics calculator */
export function calculateStatistics(input: string): CalculationOutput {
  const nums = input
    .split(/[\s,;]+/)
    .map((s) => parseFloat(s.trim()))
    .filter((n) => !isNaN(n));

  if (nums.length === 0) {
    return { primaryResult: { label: 'Result', value: 'No data' }, error: 'Enter a list of numbers separated by commas or spaces.' };
  }

  const sorted = [...nums].sort((a, b) => a - b);
  const n = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;

  // Median
  const mid = Math.floor(n / 2);
  const median = n % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  // Mode
  const freq: Record<number, number> = {};
  nums.forEach((v) => { freq[v] = (freq[v] || 0) + 1; });
  const maxFreq = Math.max(...Object.values(freq));
  const modes = Object.entries(freq).filter(([, f]) => f === maxFreq).map(([v]) => Number(v));

  // Variance & Std Dev
  const popVariance = nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
  const sampVariance = n > 1 ? nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (n - 1) : 0;
  const popStdDev = Math.sqrt(popVariance);
  const sampStdDev = Math.sqrt(sampVariance);

  return {
    primaryResult: {
      label: 'Mean (Average)',
      value: mean.toFixed(4),
      subtext: `${n} data points  |  Std Dev: ${sampStdDev.toFixed(4)}`,
    },
    details: [
      { label: 'Count (n)', value: String(n) },
      { label: 'Sum', value: sum.toFixed(4) },
      { label: 'Mean', value: mean.toFixed(6), highlight: true },
      { label: 'Median', value: median.toFixed(6) },
      { label: 'Mode', value: modes.join(', ') + (maxFreq === 1 ? ' (no repeat)' : ` (×${maxFreq})`) },
      { label: 'Range', value: range.toFixed(4) },
      { label: 'Minimum', value: String(min) },
      { label: 'Maximum', value: String(max) },
      { label: 'Population Std Dev (σ)', value: popStdDev.toFixed(6) },
      { label: 'Sample Std Dev (s)', value: sampStdDev.toFixed(6), highlight: true },
      { label: 'Population Variance', value: popVariance.toFixed(6) },
      { label: 'Sample Variance', value: sampVariance.toFixed(6) },
    ],
    formula: 's = √[ Σ(xᵢ − x̄)² / (n − 1) ]   |   σ = √[ Σ(xᵢ − x̄)² / n ]',
  };
}

/** Quadratic formula solver */
export function solveQuadratic(a: number, b: number, c: number): CalculationOutput {
  if (a === 0) {
    if (b === 0) {
      return { primaryResult: { label: 'Result', value: 'No solution' }, error: 'When a=0 and b=0, no equation exists.' };
    }
    const x = -c / b;
    return {
      primaryResult: { label: 'Linear Solution (a=0)', value: `x = ${x}` },
      details: [{ label: 'x', value: x.toFixed(6) }],
      formula: 'bx + c = 0  →  x = −c/b',
    };
  }

  const disc = b * b - 4 * a * c;
  const vertex = { x: -b / (2 * a), y: c - (b * b) / (4 * a) };

  if (disc > 0) {
    const x1 = (-b + Math.sqrt(disc)) / (2 * a);
    const x2 = (-b - Math.sqrt(disc)) / (2 * a);
    return {
      primaryResult: { label: 'Roots', value: `x₁ = ${x1.toFixed(6)},  x₂ = ${x2.toFixed(6)}` },
      details: [
        { label: 'Discriminant (Δ)', value: disc.toFixed(6) },
        { label: 'Root Type', value: 'Two distinct real roots' },
        { label: 'x₁', value: x1.toFixed(8), highlight: true },
        { label: 'x₂', value: x2.toFixed(8), highlight: true },
        { label: 'Vertex x', value: vertex.x.toFixed(6) },
        { label: 'Vertex y', value: vertex.y.toFixed(6) },
      ],
      formula: 'x = [−b ± √(b² − 4ac)] / (2a)',
    };
  } else if (disc === 0) {
    const x = -b / (2 * a);
    return {
      primaryResult: { label: 'Repeated Root', value: `x = ${x.toFixed(6)}` },
      details: [
        { label: 'Discriminant (Δ)', value: '0' },
        { label: 'Root Type', value: 'One repeated real root' },
        { label: 'x', value: x.toFixed(8), highlight: true },
      ],
      formula: 'x = −b / (2a)',
    };
  } else {
    const realPart = -b / (2 * a);
    const imagPart = Math.sqrt(-disc) / (2 * a);
    return {
      primaryResult: { label: 'Complex Roots', value: `x = ${realPart.toFixed(4)} ± ${imagPart.toFixed(4)}i` },
      details: [
        { label: 'Discriminant (Δ)', value: disc.toFixed(6) },
        { label: 'Root Type', value: 'Two complex conjugate roots' },
        { label: 'x₁', value: `${realPart.toFixed(6)} + ${imagPart.toFixed(6)}i`, highlight: true },
        { label: 'x₂', value: `${realPart.toFixed(6)} − ${imagPart.toFixed(6)}i`, highlight: true },
      ],
      formula: 'x = [−b ± i√(4ac − b²)] / (2a)',
    };
  }
}

/** Factorial */
function factorial(n: number): number {
  if (n < 0) return NaN;
  if (n === 0 || n === 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** Permutations & Combinations */
export function calculatePermComb(n: number, r: number): CalculationOutput {
  const nInt = Math.round(n);
  const rInt = Math.round(r);
  if (nInt < 0 || rInt < 0 || rInt > nInt) {
    return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'n must be ≥ r ≥ 0.' };
  }
  const nPr = factorial(nInt) / factorial(nInt - rInt);
  const nCr = factorial(nInt) / (factorial(rInt) * factorial(nInt - rInt));

  return {
    primaryResult: { label: `${nInt}P${rInt} (Permutations)`, value: nPr.toLocaleString() },
    details: [
      { label: `${nInt}P${rInt} — Permutations`, value: nPr.toLocaleString(), highlight: true },
      { label: `${nInt}C${rInt} — Combinations`, value: nCr.toLocaleString(), highlight: true },
      { label: `${nInt}! (n factorial)`, value: nInt <= 20 ? factorial(nInt).toLocaleString() : '> 10²⁰' },
      { label: `${rInt}! (r factorial)`, value: rInt <= 20 ? factorial(rInt).toLocaleString() : '> 10²⁰' },
    ],
    formula: 'nPr = n! / (n−r)!   |   nCr = n! / [r!(n−r)!]',
  };
}

/** Z-Score Calculator */
export function calculateZScore(value: number, mean: number, stdDev: number): CalculationOutput {
  if (stdDev === 0) {
    return { primaryResult: { label: 'Z-Score', value: 'Undefined' }, error: 'Standard deviation cannot be zero.' };
  }
  const z = (value - mean) / stdDev;

  // Approximate p-value (one-tailed) using error function approximation
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const pValue = z >= 0 ? p : 1 - p;
  const pTwoTail = 2 * Math.min(pValue, 1 - pValue);

  return {
    primaryResult: { label: 'Z-Score', value: z.toFixed(4) },
    details: [
      { label: 'Value (x)', value: String(value) },
      { label: 'Population Mean (μ)', value: String(mean) },
      { label: 'Standard Deviation (σ)', value: String(stdDev) },
      { label: 'Z-Score', value: z.toFixed(6), highlight: true },
      { label: 'P-Value (one-tail)', value: pValue.toFixed(6) },
      { label: 'P-Value (two-tail)', value: pTwoTail.toFixed(6) },
    ],
    formula: 'z = (x − μ) / σ',
  };
}

/** Triangle Calculator — SSS, SAS, ASA, AAS, right triangle */
export function calculateTriangle(
  a: number, b: number, c: number,
  angleA: number, angleB: number, angleC: number
): CalculationOutput {
  // Fill in what we can
  let sideA = a, sideB = b, sideC = c;
  let angA = angleA, angB = angleB, angC = angleC;

  // Convert angles to radians helper
  const toRad = (d: number) => d * Math.PI / 180;
  const toDeg = (r: number) => r * 180 / Math.PI;

  // Angle sum check
  const knownAngles = [angA, angB, angC].filter(a => a > 0);
  if (knownAngles.length === 2) {
    const missing = 180 - knownAngles.reduce((a, b) => a + b, 0);
    if (angA === 0) angA = missing;
    else if (angB === 0) angB = missing;
    else angC = missing;
  } else if (knownAngles.length === 1 && sideA > 0 && sideB > 0 && sideC > 0) {
    // SSS — compute all angles
    angA = toDeg(Math.acos((sideB ** 2 + sideC ** 2 - sideA ** 2) / (2 * sideB * sideC)));
    angB = toDeg(Math.acos((sideA ** 2 + sideC ** 2 - sideB ** 2) / (2 * sideA * sideC)));
    angC = 180 - angA - angB;
  }

  // Law of Sines to find missing sides
  if (sideA > 0 && angA > 0 && angB > 0 && sideB === 0) sideB = sideA * Math.sin(toRad(angB)) / Math.sin(toRad(angA));
  if (sideA > 0 && angA > 0 && angC > 0 && sideC === 0) sideC = sideA * Math.sin(toRad(angC)) / Math.sin(toRad(angA));

  const s = (sideA + sideB + sideC) / 2;
  const area = sideA > 0 && sideB > 0 && sideC > 0
    ? Math.sqrt(s * (s - sideA) * (s - sideB) * (s - sideC))
    : (sideA > 0 && sideB > 0 && angC > 0 ? 0.5 * sideA * sideB * Math.sin(toRad(angC)) : 0);
  const perimeter = sideA + sideB + sideC;

  // Validate triangle inequality
  if (sideA > 0 && sideB > 0 && sideC > 0) {
    if (sideA + sideB <= sideC || sideA + sideC <= sideB || sideB + sideC <= sideA) {
      return { primaryResult: { label: 'Triangle', value: 'Invalid' }, error: 'These sides cannot form a triangle (triangle inequality violated).' };
    }
  }

  return {
    primaryResult: {
      label: 'Area',
      value: area > 0 ? area.toFixed(4) : 'Incomplete inputs',
      subtext: perimeter > 0 ? `Perimeter: ${perimeter.toFixed(4)}` : undefined,
    },
    details: [
      { label: 'Side a', value: sideA > 0 ? sideA.toFixed(4) : '—' },
      { label: 'Side b', value: sideB > 0 ? sideB.toFixed(4) : '—' },
      { label: 'Side c', value: sideC > 0 ? sideC.toFixed(4) : '—' },
      { label: 'Angle A', value: angA > 0 ? `${angA.toFixed(4)}°` : '—' },
      { label: 'Angle B', value: angB > 0 ? `${angB.toFixed(4)}°` : '—' },
      { label: 'Angle C', value: angC > 0 ? `${angC.toFixed(4)}°` : '—' },
      { label: 'Area', value: area > 0 ? area.toFixed(6) : '—', highlight: true },
      { label: 'Perimeter', value: perimeter > 0 ? perimeter.toFixed(4) : '—' },
    ],
    formula: 'Area = √[s(s−a)(s−b)(s−c)]   |   Law of Sines: a/sin(A) = b/sin(B) = c/sin(C)',
  };
}

/** Area Calculator */
export function calculateArea(
  shape: 'rectangle' | 'square' | 'circle' | 'triangle' | 'trapezoid' | 'parallelogram' | 'ellipse',
  dim1: number, dim2 = 0, dim3 = 0
): CalculationOutput {
  let area = 0, perimeter = 0, label = '', formula = '';
  const PI = Math.PI;

  if (shape === 'rectangle') {
    area = dim1 * dim2;
    perimeter = 2 * (dim1 + dim2);
    label = 'Rectangle Area';
    formula = 'A = l × w';
  } else if (shape === 'square') {
    area = dim1 * dim1;
    perimeter = 4 * dim1;
    label = 'Square Area';
    formula = 'A = s²';
  } else if (shape === 'circle') {
    area = PI * dim1 * dim1;
    perimeter = 2 * PI * dim1;
    label = 'Circle Area';
    formula = 'A = πr²';
  } else if (shape === 'triangle') {
    area = 0.5 * dim1 * dim2;
    label = 'Triangle Area';
    formula = 'A = ½ × base × height';
  } else if (shape === 'trapezoid') {
    area = 0.5 * (dim1 + dim2) * dim3;
    label = 'Trapezoid Area';
    formula = 'A = ½ × (a + b) × h';
  } else if (shape === 'parallelogram') {
    area = dim1 * dim2;
    label = 'Parallelogram Area';
    formula = 'A = base × height';
  } else if (shape === 'ellipse') {
    area = PI * dim1 * dim2;
    perimeter = PI * (3 * (dim1 + dim2) - Math.sqrt((3 * dim1 + dim2) * (dim1 + 3 * dim2)));
    label = 'Ellipse Area';
    formula = 'A = π × a × b';
  }

  return {
    primaryResult: { label, value: area.toFixed(6), subtext: perimeter > 0 ? `Perimeter: ${perimeter.toFixed(4)}` : undefined },
    details: [
      { label: 'Area', value: area.toFixed(6), highlight: true },
      ...(perimeter > 0 ? [{ label: 'Perimeter', value: perimeter.toFixed(4) }] : []),
    ],
    formula,
  };
}

/** Volume Calculator */
export function calculateVolume(
  shape: 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone' | 'pyramid' | 'ellipsoid',
  dim1: number, dim2 = 0, dim3 = 0
): CalculationOutput {
  let vol = 0, surfArea = 0, formula = '';
  const PI = Math.PI;

  if (shape === 'cube') {
    vol = dim1 ** 3;
    surfArea = 6 * dim1 ** 2;
    formula = 'V = s³  |  SA = 6s²';
  } else if (shape === 'cuboid') {
    vol = dim1 * dim2 * dim3;
    surfArea = 2 * (dim1 * dim2 + dim2 * dim3 + dim1 * dim3);
    formula = 'V = l × w × h  |  SA = 2(lw + wh + lh)';
  } else if (shape === 'sphere') {
    vol = (4 / 3) * PI * dim1 ** 3;
    surfArea = 4 * PI * dim1 ** 2;
    formula = 'V = (4/3)πr³  |  SA = 4πr²';
  } else if (shape === 'cylinder') {
    vol = PI * dim1 ** 2 * dim2;
    surfArea = 2 * PI * dim1 * (dim1 + dim2);
    formula = 'V = πr²h  |  SA = 2πr(r + h)';
  } else if (shape === 'cone') {
    const slant = Math.sqrt(dim1 ** 2 + dim2 ** 2);
    vol = (1 / 3) * PI * dim1 ** 2 * dim2;
    surfArea = PI * dim1 * (dim1 + slant);
    formula = 'V = (1/3)πr²h  |  SA = πr(r + l)';
  } else if (shape === 'pyramid') {
    vol = (1 / 3) * dim1 * dim2 * dim3;
    formula = 'V = (1/3) × base area × height';
  } else if (shape === 'ellipsoid') {
    vol = (4 / 3) * PI * dim1 * dim2 * dim3;
    formula = 'V = (4/3)π × a × b × c';
  }

  return {
    primaryResult: { label: 'Volume', value: vol.toFixed(6) },
    details: [
      { label: 'Volume', value: vol.toFixed(6), highlight: true },
      ...(surfArea > 0 ? [{ label: 'Surface Area', value: surfArea.toFixed(6) }] : []),
    ],
    formula,
  };
}

/** Pythagorean Theorem */
export function calculatePythagorean(a: number, b: number, c: number): CalculationOutput {
  let sideA = a, sideB = b, hyp = c;
  const missing = [a, b, c].filter(v => v === 0).length;

  if (missing !== 1) {
    return { primaryResult: { label: 'Result', value: 'Input 2 sides' }, error: 'Enter exactly 2 known sides (leave the unknown as 0).' };
  }

  if (hyp === 0) {
    hyp = Math.sqrt(sideA ** 2 + sideB ** 2);
  } else if (sideB === 0) {
    if (hyp <= sideA) return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'Hypotenuse must be longer than each leg.' };
    sideB = Math.sqrt(hyp ** 2 - sideA ** 2);
  } else {
    if (hyp <= sideB) return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'Hypotenuse must be longer than each leg.' };
    sideA = Math.sqrt(hyp ** 2 - sideB ** 2);
  }

  const area = 0.5 * sideA * sideB;
  const perimeter = sideA + sideB + hyp;
  const toRad = (d: number) => d * Math.PI / 180;
  const angleA = (Math.atan2(sideA, sideB) * 180 / Math.PI);
  const angleB = 90 - angleA;

  return {
    primaryResult: { label: 'Result', value: `a=${sideA.toFixed(4)}, b=${sideB.toFixed(4)}, c=${hyp.toFixed(4)}` },
    details: [
      { label: 'Side a (leg)', value: sideA.toFixed(6), highlight: true },
      { label: 'Side b (leg)', value: sideB.toFixed(6), highlight: true },
      { label: 'Side c (hypotenuse)', value: hyp.toFixed(6), highlight: true },
      { label: 'Angle A', value: `${angleA.toFixed(4)}°` },
      { label: 'Angle B', value: `${angleB.toFixed(4)}°` },
      { label: 'Angle C', value: '90°' },
      { label: 'Area', value: area.toFixed(6) },
      { label: 'Perimeter', value: perimeter.toFixed(6) },
    ],
    formula: 'a² + b² = c²  →  c = √(a² + b²)',
  };
}

/** Fraction Calculator */
export function calculateFraction(
  n1: number, d1: number,
  n2: number, d2: number,
  op: '+' | '-' | '×' | '÷'
): CalculationOutput {
  if (d1 === 0 || d2 === 0) {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: 'Denominators cannot be zero.' };
  }
  if (op === '÷' && n2 === 0) {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: 'Cannot divide by zero fraction.' };
  }

  const gcd = (a: number, b: number): number => b === 0 ? Math.abs(a) : gcd(b, a % b);
  let rn: number, rd: number;

  if (op === '+') { rn = n1 * d2 + n2 * d1; rd = d1 * d2; }
  else if (op === '-') { rn = n1 * d2 - n2 * d1; rd = d1 * d2; }
  else if (op === '×') { rn = n1 * n2; rd = d1 * d2; }
  else { rn = n1 * d2; rd = d1 * n2; }

  const g = gcd(Math.abs(rn), Math.abs(rd));
  const sn = rn / g;
  const sd = rd / g;
  const normalized = sd < 0 ? `${-sn}/${-sd}` : `${sn}/${sd}`;
  const decimal = sn / sd;
  const mixedWhole = Math.trunc(decimal);
  const mixedNum = Math.abs(sn % sd);
  const mixedDen = Math.abs(sd);
  const mixed = mixedNum === 0 ? String(mixedWhole) : `${mixedWhole} ${mixedNum}/${mixedDen}`;

  return {
    primaryResult: { label: 'Result', value: normalized },
    details: [
      { label: 'Expression', value: `(${n1}/${d1}) ${op} (${n2}/${d2})` },
      { label: 'Result (fraction)', value: normalized, highlight: true },
      { label: 'Mixed number', value: mixed },
      { label: 'Decimal', value: decimal.toFixed(8) },
    ],
    formula: op === '+' ? '(a/b) + (c/d) = (ad + bc) / bd'
      : op === '-' ? '(a/b) − (c/d) = (ad − bc) / bd'
      : op === '×' ? '(a/b) × (c/d) = ac / bd'
      : '(a/b) ÷ (c/d) = (a/b) × (d/c) = ad / bc',
  };
}

/** GCF & LCM */
export function calculateGCFLCM(a: number, b: number): CalculationOutput {
  const gcd = (x: number, y: number): number => y === 0 ? x : gcd(y, x % y);
  const ai = Math.abs(Math.round(a));
  const bi = Math.abs(Math.round(b));
  const gcf = gcd(ai, bi);
  const lcm = ai * bi / gcf;

  // Prime factorization
  const primeFactors = (n: number) => {
    const factors: number[] = [];
    let d = 2;
    while (d * d <= n) {
      while (n % d === 0) { factors.push(d); n = Math.floor(n / d); }
      d++;
    }
    if (n > 1) factors.push(n);
    return factors;
  };

  return {
    primaryResult: { label: 'GCF (Greatest Common Factor)', value: String(gcf) },
    details: [
      { label: 'GCF / GCD', value: String(gcf), highlight: true },
      { label: 'LCM (Least Common Multiple)', value: String(lcm), highlight: true },
      { label: `Factors of ${ai}`, value: primeFactors(ai).join(' × ') || '1' },
      { label: `Factors of ${bi}`, value: primeFactors(bi).join(' × ') || '1' },
    ],
    formula: 'GCF = product of common prime factors  |  LCM = (a × b) / GCF',
  };
}

/** Exponent Calculator */
export function calculateExponent(base: number, exp: number): CalculationOutput {
  if (base === 0 && exp < 0) {
    return { primaryResult: { label: 'Result', value: 'Undefined' }, error: 'Zero to a negative power is undefined.' };
  }
  const result = Math.pow(base, exp);
  const root = exp !== 0 ? Math.pow(result, 1 / exp) : 1;

  return {
    primaryResult: { label: `${base}^${exp}`, value: isFinite(result) ? result.toFixed(8) : (result > 0 ? '+∞' : '−∞') },
    details: [
      { label: 'Base', value: String(base) },
      { label: 'Exponent', value: String(exp) },
      { label: 'Result', value: isFinite(result) ? result.toString() : String(result), highlight: true },
      { label: 'Logarithm (base 10)', value: result > 0 ? Math.log10(result).toFixed(6) : 'N/A' },
      { label: 'Natural Log (ln)', value: result > 0 ? Math.log(result).toFixed(6) : 'N/A' },
    ],
    formula: 'b^n = b × b × ... × b (n times)',
  };
}

/** Logarithm Calculator */
export function calculateLog(value: number, base: number): CalculationOutput {
  if (value <= 0) {
    return { primaryResult: { label: 'Result', value: 'Undefined' }, error: 'Logarithm is undefined for non-positive values.' };
  }
  if (base <= 0 || base === 1) {
    return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'Logarithm base must be positive and not equal to 1.' };
  }
  const result = Math.log(value) / Math.log(base);

  return {
    primaryResult: { label: `log₍${base}₎(${value})`, value: result.toFixed(8) },
    details: [
      { label: `log${base}(${value})`, value: result.toFixed(8), highlight: true },
      { label: 'log₁₀ (common log)', value: Math.log10(value).toFixed(8) },
      { label: 'ln (natural log)', value: Math.log(value).toFixed(8) },
      { label: 'log₂ (binary log)', value: Math.log2(value).toFixed(8) },
    ],
    formula: 'logₐ(x) = ln(x) / ln(a)',
  };
}

/** Half-Life Calculator */
export function calculateHalfLife(
  initialAmount: number,
  halfLife: number,
  time: number
): CalculationOutput {
  if (halfLife <= 0) return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'Half-life must be positive.' };
  const remaining = initialAmount * Math.pow(0.5, time / halfLife);
  const decayed = initialAmount - remaining;
  const pctRemaining = (remaining / initialAmount) * 100;

  const tableHeaders = ['Time', 'Remaining', '% Left'];
  const tableRows = [];
  for (let t = 0; t <= Math.min(time, halfLife * 10); t += halfLife) {
    const rem = initialAmount * Math.pow(0.5, t / halfLife);
    tableRows.push({
      'Time': t.toFixed(2),
      'Remaining': rem.toFixed(4),
      '% Left': `${((rem / initialAmount) * 100).toFixed(2)}%`,
    });
  }

  return {
    primaryResult: {
      label: 'Amount Remaining',
      value: `${remaining.toFixed(4)}`,
      subtext: `${pctRemaining.toFixed(2)}% remaining after ${time} units`,
    },
    details: [
      { label: 'Initial Amount', value: String(initialAmount) },
      { label: 'Half-Life', value: String(halfLife) },
      { label: 'Elapsed Time', value: String(time) },
      { label: 'Remaining', value: remaining.toFixed(6), highlight: true },
      { label: 'Decayed Amount', value: decayed.toFixed(6) },
      { label: 'Percent Remaining', value: `${pctRemaining.toFixed(4)}%` },
    ],
    tableHeaders,
    tableRows,
    formula: 'N(t) = N₀ × (½)^(t/t½)',
  };
}

/** Number Base Converter */
export function convertNumberBase(input: string, fromBase: number, toBase: number): CalculationOutput {
  const bases: Record<number, string> = { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };
  const clean = input.trim().toUpperCase();
  const decimal = parseInt(clean, fromBase);

  if (isNaN(decimal)) {
    return { primaryResult: { label: 'Result', value: 'Invalid' }, error: `"${input}" is not a valid ${bases[fromBase] || `Base-${fromBase}`} number.` };
  }

  return {
    primaryResult: { label: `${bases[fromBase] || `Base-${fromBase}`} → ${bases[toBase] || `Base-${toBase}`}`, value: decimal.toString(toBase).toUpperCase() },
    details: [
      { label: 'Decimal (Base 10)', value: String(decimal), highlight: true },
      { label: 'Binary (Base 2)', value: decimal.toString(2) },
      { label: 'Octal (Base 8)', value: decimal.toString(8) },
      { label: 'Hexadecimal (Base 16)', value: decimal.toString(16).toUpperCase() },
      { label: `Base ${toBase} Result`, value: decimal.toString(toBase).toUpperCase(), highlight: true },
    ],
    formula: `Parse "${clean}" as base-${fromBase} → convert to base-${toBase}`,
  };
}

/** Random Number Generator */
export function generateRandomNumbers(min: number, max: number, count: number, allowDuplicates: boolean): CalculationOutput {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const n = Math.min(1000, Math.max(1, count));
  const range = hi - lo + 1;

  if (!allowDuplicates && n > range) {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: `Cannot generate ${n} unique numbers in the range [${lo}, ${hi}].` };
  }

  const pool = Array.from({ length: range }, (_, i) => lo + i);
  const results: number[] = [];

  if (allowDuplicates) {
    for (let i = 0; i < n; i++) results.push(lo + Math.floor(Math.random() * range));
  } else {
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      results.push(pool.splice(idx, 1)[0]);
    }
  }

  return {
    primaryResult: { label: 'Generated Numbers', value: results.slice(0, 5).join(', ') + (n > 5 ? ` ... (${n} total)` : '') },
    details: [
      { label: 'Range', value: `${lo} to ${hi}` },
      { label: 'Count', value: String(n) },
      { label: 'Duplicates Allowed', value: allowDuplicates ? 'Yes' : 'No' },
      { label: 'Numbers', value: results.join(', '), highlight: true },
    ],
    formula: 'Cryptographically non-secure — uses Math.random()',
  };
}

/** Slope Calculator */
export function calculateSlope(x1: number, y1: number, x2: number, y2: number): CalculationOutput {
  if (x1 === x2) {
    return {
      primaryResult: { label: 'Slope', value: 'Undefined (vertical line)' },
      details: [{ label: 'Line Type', value: 'Vertical — undefined slope', highlight: true }],
      formula: 'm = (y₂ − y₁) / (x₂ − x₁)',
    };
  }
  const m = (y2 - y1) / (x2 - x1);
  const b = y1 - m * x1;
  const angle = Math.atan(m) * 180 / Math.PI;
  const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

  return {
    primaryResult: { label: 'Slope (m)', value: m.toFixed(6) },
    details: [
      { label: 'Slope (m)', value: m.toFixed(6), highlight: true },
      { label: 'Y-Intercept (b)', value: b.toFixed(6) },
      { label: 'Line Equation', value: `y = ${m.toFixed(4)}x + ${b.toFixed(4)}` },
      { label: 'Angle with x-axis', value: `${angle.toFixed(4)}°` },
      { label: 'Distance between points', value: dist.toFixed(6) },
      { label: 'Midpoint', value: `(${((x1 + x2) / 2).toFixed(4)}, ${((y1 + y2) / 2).toFixed(4)})` },
    ],
    formula: 'm = (y₂ − y₁) / (x₂ − x₁)  |  y = mx + b',
  };
}

/** Scientific Notation */
export function toScientificNotation(value: number): CalculationOutput {
  if (value === 0) {
    return { primaryResult: { label: 'Scientific Notation', value: '0' }, details: [], formula: 'a × 10^n' };
  }
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const coeff = value / Math.pow(10, exp);

  return {
    primaryResult: { label: 'Scientific Notation', value: `${coeff.toFixed(6)} × 10^${exp}` },
    details: [
      { label: 'Original Value', value: value.toString() },
      { label: 'Coefficient', value: coeff.toFixed(8) },
      { label: 'Exponent', value: String(exp) },
      { label: 'Scientific Notation', value: `${coeff.toFixed(6)} × 10^${exp}`, highlight: true },
      { label: 'Engineering Notation', value: (() => { const e3 = Math.floor(exp / 3) * 3; return `${(value / Math.pow(10, e3)).toFixed(4)} × 10^${e3}`; })() },
    ],
    formula: 'n = a × 10^b where 1 ≤ |a| < 10',
  };
}

/** Average / Mean Calculator */
export function calculateAverage(input: string, mode: string): CalculationOutput {
  const nums = input
    .split(/[\s,;]+/)
    .map((s) => parseFloat(s.trim()))
    .filter((n) => !isNaN(n));

  if (nums.length === 0) {
    return { primaryResult: { label: 'Result', value: 'No data' }, error: 'Enter numbers separated by commas or spaces.' };
  }

  const n = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / n;

  // Weighted mean (if mode is 'weighted', every other number is a weight)
  // For simple mode, just compute all averages
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(n / 2);
  const median = n % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  // Geometric mean (only positive)
  const allPositive = nums.every(x => x > 0);
  const geometricMean = allPositive ? Math.pow(nums.reduce((a, b) => a * b, 1), 1 / n) : NaN;

  // Harmonic mean
  const harmonicMean = allPositive ? n / nums.reduce((a, b) => a + 1 / b, 0) : NaN;

  // RMS
  const rms = Math.sqrt(nums.reduce((a, b) => a + b * b, 0) / n);

  return {
    primaryResult: {
      label: 'Arithmetic Mean (Average)',
      value: mean.toFixed(6).replace(/\.?0+$/, ''),
      subtext: `Sum: ${sum} | Count: ${n}`,
    },
    details: [
      { label: 'Arithmetic Mean', value: mean.toFixed(6).replace(/\.?0+$/, ''), highlight: true },
      { label: 'Median', value: median.toFixed(6).replace(/\.?0+$/, '') },
      { label: 'Sum', value: sum.toFixed(6).replace(/\.?0+$/, '') },
      { label: 'Count', value: String(n) },
      { label: 'Min', value: sorted[0].toString() },
      { label: 'Max', value: sorted[n - 1].toString() },
      ...(allPositive ? [
        { label: 'Geometric Mean', value: geometricMean.toFixed(6).replace(/\.?0+$/, '') },
        { label: 'Harmonic Mean', value: harmonicMean.toFixed(6).replace(/\.?0+$/, '') },
      ] : []),
      { label: 'RMS (Quadratic Mean)', value: rms.toFixed(6).replace(/\.?0+$/, '') },
    ],
    formula: 'Mean = Σx / n',
  };
}

/** Ratio Calculator */
export function calculateRatio(a: number, b: number, c: number, mode: string): CalculationOutput {
  if (mode === 'simplify') {
    const gcd = (x: number, y: number): number => y === 0 ? x : gcd(y, x % y);
    const g = gcd(Math.abs(Math.round(a)), Math.abs(Math.round(b)));
    const sa = g > 0 ? Math.round(a) / g : a;
    const sb = g > 0 ? Math.round(b) / g : b;

    return {
      primaryResult: {
        label: 'Simplified Ratio',
        value: `${sa} : ${sb}`,
        subtext: `Original: ${Math.round(a)} : ${Math.round(b)}`,
      },
      details: [
        { label: 'Original Ratio', value: `${Math.round(a)} : ${Math.round(b)}` },
        { label: 'Simplified', value: `${sa} : ${sb}`, highlight: true },
        { label: 'GCD', value: String(g) },
        { label: 'As Decimal', value: (a / b).toFixed(6).replace(/\.?0+$/, '') },
        { label: 'As Fraction', value: `${sa}/${sb}` },
        { label: 'As Percentage', value: `${((a / b) * 100).toFixed(2)}%` },
      ],
      formula: 'Simplified ratio: divide both terms by their GCD',
    };
  } else {
    // Solve A:B = C:? or A:B = ?:C
    const d = (b * c) / a;
    return {
      primaryResult: {
        label: 'Missing Value',
        value: d.toFixed(4).replace(/\.?0+$/, ''),
        subtext: `${a} : ${b} = ${c} : ${d.toFixed(4).replace(/\.?0+$/, '')}`,
      },
      details: [
        { label: 'A', value: String(a) },
        { label: 'B', value: String(b) },
        { label: 'C', value: String(c) },
        { label: 'D (missing)', value: d.toFixed(6).replace(/\.?0+$/, ''), highlight: true },
        { label: 'Proportion', value: `${a}:${b} = ${c}:${d.toFixed(4).replace(/\.?0+$/, '')}` },
      ],
      formula: 'A/B = C/D → D = (B × C) / A',
    };
  }
}

/** Proportion Solver */
export function calculateProportion(a: number, b: number, c: number): CalculationOutput {
  if (a === 0) {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: 'A cannot be zero (division by zero).' };
  }
  const d = (b * c) / a;
  const crossProduct = a * d;

  return {
    primaryResult: {
      label: 'Missing Value (X)',
      value: d.toFixed(6).replace(/\.?0+$/, ''),
      subtext: `${a}/${b} = ${c}/${d.toFixed(4).replace(/\.?0+$/, '')}`,
    },
    details: [
      { label: 'A', value: String(a) },
      { label: 'B', value: String(b) },
      { label: 'C', value: String(c) },
      { label: 'X (solved)', value: d.toFixed(6).replace(/\.?0+$/, ''), highlight: true },
      { label: 'Cross Product (A×X)', value: crossProduct.toFixed(4).replace(/\.?0+$/, '') },
      { label: 'Cross Product (B×C)', value: (b * c).toFixed(4).replace(/\.?0+$/, '') },
      { label: 'Verification', value: crossProduct.toFixed(4) === (b * c).toFixed(4) ? '✓ Valid proportion' : '✗ Check inputs' },
    ],
    formula: 'A/B = C/X → X = (B × C) / A',
  };
}

/** Modulo / Remainder Calculator */
export function calculateModulo(a: number, b: number): CalculationOutput {
  if (b === 0) {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: 'Cannot divide by zero.' };
  }
  const remainder = a % b;
  const quotient = Math.floor(a / b);
  const isEven = remainder === 0;

  return {
    primaryResult: {
      label: 'Remainder (Modulo)',
      value: String(remainder),
      subtext: `${a} mod ${b} = ${remainder}`,
    },
    details: [
      { label: 'Dividend', value: String(a) },
      { label: 'Divisor', value: String(b) },
      { label: 'Quotient', value: String(quotient) },
      { label: 'Remainder', value: String(remainder), highlight: true },
      { label: 'Evenly Divisible?', value: isEven ? 'Yes' : 'No' },
      { label: 'Verification', value: `${quotient} × ${b} + ${remainder} = ${quotient * b + remainder}` },
    ],
    formula: `${a} = ${quotient} × ${b} + ${remainder}`,
  };
}
