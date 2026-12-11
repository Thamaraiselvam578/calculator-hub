import { CalculationOutput } from '../calculators/types';

// =============================================================================
// UNIT CONVERSION ENGINE
// =============================================================================
const CONVERSIONS: Record<string, Record<string, number>> = {
  length: {
    // base: meter
    km: 1000, m: 1, cm: 0.01, mm: 0.001, um: 1e-6, nm: 1e-9,
    mi: 1609.344, yd: 0.9144, ft: 0.3048, 'in': 0.0254,
    nmi: 1852, ly: 9.461e15, au: 1.496e11,
  },
  area: {
    // base: m²
    km2: 1e6, m2: 1, cm2: 0.0001, mm2: 1e-6,
    mi2: 2589988.1, yd2: 0.836127, ft2: 0.092903, in2: 0.000645,
    ha: 10000, ac: 4046.86,
  },
  volume: {
    // base: liter
    l: 1, ml: 0.001, m3: 1000, cm3: 0.001, mm3: 1e-6,
    gal: 3.78541, qt: 0.946353, pt: 0.473176, cup: 0.236588,
    floz: 0.029574, tbsp: 0.014787, tsp: 0.004929,
    'in3': 0.016387, ft3: 28.3168, yd3: 764.555,
  },
  mass: {
    // base: kg
    kg: 1, g: 0.001, mg: 1e-6, ug: 1e-9, t: 1000,
    lb: 0.453592, oz: 0.028350, ton: 907.185,
    stone: 6.35029, ct: 0.0002,
  },
  speed: {
    // base: m/s
    'ms': 1, kmh: 1 / 3.6, mph: 0.44704, fps: 0.3048, kn: 0.514444,
    mach: 340.29,
  },
  pressure: {
    // base: Pa
    pa: 1, kpa: 1000, mpa: 1e6, bar: 1e5, mbar: 100,
    psi: 6894.76, atm: 101325, mmhg: 133.322, inhg: 3386.39,
  },
  energy: {
    // base: joule
    j: 1, kj: 1000, mj: 1e6, cal: 4.184, kcal: 4184,
    wh: 3600, kwh: 3600000, btu: 1055.06, ev: 1.602e-19,
  },
  power: {
    // base: watt
    w: 1, kw: 1000, mw: 1e6, hp: 745.7, btu_h: 0.29307,
  },
  data: {
    // base: bit
    bit: 1, byte: 8, kb: 8e3, mb: 8e6, gb: 8e9, tb: 8e12, pb: 8e15,
    kib: 8192, mib: 8388608, gib: 8589934592,
  },
  time: {
    // base: second
    s: 1, ms: 0.001, us: 1e-6, min: 60, h: 3600, day: 86400,
    wk: 604800, mo: 2629800, yr: 31557600,
  },
  angle: {
    // base: degree
    deg: 1, rad: 180 / Math.PI, grad: 0.9, turn: 360, arcmin: 1 / 60, arcsec: 1 / 3600,
  },
  frequency: {
    // base: Hz
    hz: 1, khz: 1000, mhz: 1e6, ghz: 1e9,
  },
};

function convertTemp(value: number, from: string, to: string): number {
  // Convert to Celsius first
  let c: number;
  if (from === 'c') c = value;
  else if (from === 'f') c = (value - 32) * 5 / 9;
  else if (from === 'k') c = value - 273.15;
  else if (from === 'r') c = (value - 491.67) * 5 / 9;
  else c = value;

  if (to === 'c') return c;
  if (to === 'f') return c * 9 / 5 + 32;
  if (to === 'k') return c + 273.15;
  if (to === 'r') return (c + 273.15) * 9 / 5;
  return c;
}

export function convertUnit(
  value: number,
  category: string,
  fromUnit: string,
  toUnit: string
): CalculationOutput {
  const from = fromUnit.toLowerCase();
  const to = toUnit.toLowerCase();

  let result: number;

  if (category === 'temperature') {
    result = convertTemp(value, from, to);
  } else {
    const table = CONVERSIONS[category];
    if (!table) {
      return { primaryResult: { label: 'Result', value: 'Unknown category' }, error: `Category "${category}" not supported.` };
    }
    const fromFactor = table[from];
    const toFactor = table[to];
    if (fromFactor === undefined || toFactor === undefined) {
      return { primaryResult: { label: 'Result', value: 'Unknown unit' }, error: `Unit "${fromUnit}" or "${toUnit}" not recognized.` };
    }
    result = (value * fromFactor) / toFactor;
  }

  return {
    primaryResult: {
      label: `${fromUnit.toUpperCase()} → ${toUnit.toUpperCase()}`,
      value: result.toPrecision(8).replace(/\.?0+$/, ''),
      subtext: `${value} ${fromUnit} = ${result.toPrecision(8)} ${toUnit}`,
    },
    details: [
      { label: 'Input Value', value: `${value} ${fromUnit}` },
      { label: 'Converted Value', value: `${result.toPrecision(8)} ${toUnit}`, highlight: true },
    ],
    formula: `${value} ${fromUnit} × conversion factor`,
  };
}

// =============================================================================
// CONCRETE CALCULATOR
// =============================================================================
export function calculateConcrete(
  shape: 'slab' | 'footing' | 'column' | 'wall',
  dim1: number, dim2: number, dim3: number,
  pricePerYd3 = 125
): CalculationOutput {
  let cubicFt = 0;
  let shapeDesc = '';

  if (shape === 'slab') {
    cubicFt = dim1 * dim2 * (dim3 / 12); // length × width × thickness(in)
    shapeDesc = `${dim1}ft × ${dim2}ft × ${dim3}in`;
  } else if (shape === 'footing') {
    cubicFt = dim1 * dim2 * dim3; // length × width × depth (all ft)
    shapeDesc = `${dim1}ft × ${dim2}ft × ${dim3}ft`;
  } else if (shape === 'column') {
    cubicFt = Math.PI * (dim1 / 2) ** 2 * dim2; // diameter(ft) × height(ft)
    shapeDesc = `Diameter ${dim1}ft × Height ${dim2}ft`;
  } else {
    cubicFt = dim1 * dim2 * (dim3 / 12); // length × height × thickness(in)
    shapeDesc = `${dim1}ft × ${dim2}ft × ${dim3}in`;
  }

  const cubicYd = cubicFt / 27;
  const bags80lb = Math.ceil(cubicFt / 0.60);
  const bags60lb = Math.ceil(cubicFt / 0.45);
  const cost = cubicYd * pricePerYd3;

  return {
    primaryResult: {
      label: 'Concrete Volume',
      value: `${cubicYd.toFixed(2)} cubic yards`,
      subtext: `Estimated cost: $${cost.toFixed(2)}`,
    },
    details: [
      { label: 'Dimensions', value: shapeDesc },
      { label: 'Volume (ft³)', value: `${cubicFt.toFixed(2)} ft³` },
      { label: 'Volume (yd³)', value: `${cubicYd.toFixed(2)} yd³`, highlight: true },
      { label: 'Premix Bags (80 lb)', value: `${bags80lb} bags` },
      { label: 'Premix Bags (60 lb)', value: `${bags60lb} bags` },
      { label: 'Estimated Cost', value: `$${cost.toFixed(2)} @ $${pricePerYd3}/yd³`, highlight: true },
    ],
    formula: shape === 'slab'
      ? 'Vol (ft³) = Length × Width × (Thickness_in / 12)  |  Vol (yd³) = ft³ / 27'
      : 'Vol (ft³) = L × W × D  |  Vol (yd³) = ft³ / 27',
  };
}

// =============================================================================
// IP SUBNET CALCULATOR
// =============================================================================
export function calculateIPSubnet(ipAddress: string, cidr: number): CalculationOutput {
  const cidrNum = Math.min(32, Math.max(0, Math.round(cidr)));
  const parts = ipAddress.split('.').map(p => parseInt(p, 10));

  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
    return { primaryResult: { label: 'Network', value: 'Invalid IP' }, error: 'Please enter a valid IPv4 address (e.g. 192.168.1.0).' };
  }

  const ipNum = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
  const maskNum = cidrNum === 0 ? 0 : (0xFFFFFFFF << (32 - cidrNum)) >>> 0;
  const networkNum = (ipNum & maskNum) >>> 0;
  const broadcastNum = (networkNum | (~maskNum >>> 0)) >>> 0;
  const wildcard = (~maskNum) >>> 0;

  const numToIp = (n: number) =>
    [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

  const totalHosts = Math.pow(2, 32 - cidrNum);
  const usableHosts = cidrNum >= 31 ? totalHosts : Math.max(0, totalHosts - 2);

  // Determine class
  const firstOctet = parts[0];
  const ipClass = firstOctet < 128 ? 'A' : firstOctet < 192 ? 'B' : firstOctet < 224 ? 'C' : firstOctet < 240 ? 'D (Multicast)' : 'E (Reserved)';

  return {
    primaryResult: {
      label: 'Network Address',
      value: `${numToIp(networkNum)} / ${cidrNum}`,
      subtext: `${usableHosts.toLocaleString()} usable host addresses`,
    },
    details: [
      { label: 'IP Address', value: ipAddress },
      { label: 'Network Address', value: numToIp(networkNum), highlight: true },
      { label: 'Broadcast Address', value: numToIp(broadcastNum) },
      { label: 'Subnet Mask', value: numToIp(maskNum) },
      { label: 'Wildcard Mask', value: numToIp(wildcard) },
      { label: 'First Usable Host', value: cidrNum < 31 ? numToIp(networkNum + 1) : numToIp(networkNum) },
      { label: 'Last Usable Host', value: cidrNum < 31 ? numToIp(broadcastNum - 1) : numToIp(broadcastNum) },
      { label: 'Usable Hosts', value: usableHosts.toLocaleString(), highlight: true },
      { label: 'Total Addresses', value: totalHosts.toLocaleString() },
      { label: 'CIDR Notation', value: `/${cidrNum}` },
      { label: 'IP Class', value: ipClass },
    ],
    formula: 'Subnet Mask = 32 − CIDR prefix length leading 1-bits',
  };
}

// =============================================================================
// SQUARE FOOTAGE
// =============================================================================
export function calculateSquareFootage(
  rooms: { length: number; width: number; name: string }[]
): CalculationOutput {
  const roomDetails = rooms.map(r => ({
    name: r.name || 'Room',
    area: r.length * r.width,
  }));
  const total = roomDetails.reduce((s, r) => s + r.area, 0);

  return {
    primaryResult: {
      label: 'Total Square Footage',
      value: `${total.toFixed(2)} sq ft`,
      subtext: `${(total * 0.0929).toFixed(2)} m²`,
    },
    details: [
      ...roomDetails.map(r => ({ label: r.name, value: `${r.area.toFixed(2)} sq ft` })),
      { label: 'TOTAL', value: `${total.toFixed(2)} sq ft`, highlight: true },
      { label: 'In Square Meters', value: `${(total * 0.0929).toFixed(2)} m²` },
    ],
    formula: 'Area = Length × Width  |  1 ft² = 0.0929 m²',
  };
}

// =============================================================================
// FUEL COST CALCULATOR
// =============================================================================
export function calculateFuelCost(
  distanceMiles: number,
  fuelEfficiencyMpg: number,
  fuelPricePerGallon: number
): CalculationOutput {
  const gallons = distanceMiles / fuelEfficiencyMpg;
  const cost = gallons * fuelPricePerGallon;
  const costPerMile = cost / distanceMiles;
  const kpl = fuelEfficiencyMpg * 0.425144;

  return {
    primaryResult: {
      label: 'Total Fuel Cost',
      value: `$${cost.toFixed(2)}`,
      subtext: `Fuel used: ${gallons.toFixed(2)} gallons`,
    },
    details: [
      { label: 'Distance', value: `${distanceMiles} miles  (${(distanceMiles * 1.60934).toFixed(2)} km)` },
      { label: 'Fuel Efficiency', value: `${fuelEfficiencyMpg} MPG  (${kpl.toFixed(2)} km/L)` },
      { label: 'Fuel Price', value: `$${fuelPricePerGallon.toFixed(2)}/gallon` },
      { label: 'Gallons Used', value: gallons.toFixed(3) },
      { label: 'Total Fuel Cost', value: `$${cost.toFixed(2)}`, highlight: true },
      { label: 'Cost per Mile', value: `$${costPerMile.toFixed(4)}/mile` },
    ],
    formula: 'Cost = (Distance / MPG) × Price per gallon',
  };
}

// =============================================================================
// OHM'S LAW
// =============================================================================
export function calculateOhmsLaw(
  voltage: number | null,
  current: number | null,
  resistance: number | null
): CalculationOutput {
  let V = voltage, I = current, R = resistance;
  let solved = '';

  if (V === null && I !== null && R !== null) { V = I * R; solved = 'Voltage'; }
  else if (I === null && V !== null && R !== null) { I = V / R; solved = 'Current'; }
  else if (R === null && V !== null && I !== null) { R = V / I; solved = 'Resistance'; }
  else {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: 'Provide exactly 2 of the 3 values (V, I, R).' };
  }

  const power = V! * I!;
  const powerWatts = power;

  return {
    primaryResult: { label: solved, value: `${solved === 'Voltage' ? `${V!.toFixed(4)} V` : solved === 'Current' ? `${I!.toFixed(6)} A` : `${R!.toFixed(4)} Ω`}` },
    details: [
      { label: 'Voltage (V)', value: `${V!.toFixed(4)} V`, highlight: solved === 'Voltage' },
      { label: 'Current (I)', value: `${I!.toFixed(6)} A`, highlight: solved === 'Current' },
      { label: 'Resistance (R)', value: `${R!.toFixed(4)} Ω`, highlight: solved === 'Resistance' },
      { label: 'Power (P = V×I)', value: `${powerWatts.toFixed(4)} W` },
    ],
    formula: 'V = I × R  |  I = V / R  |  R = V / I  |  P = V × I',
  };
}

// =============================================================================
// TIP CALCULATOR (Full version)
// =============================================================================
export function calculateTipFull(
  billAmount: number, tipPct: number, numPeople: number,
  roundUp: boolean
): CalculationOutput {
  const bill = Math.max(0, billAmount);
  const tip = Math.max(0, tipPct) / 100;
  const people = Math.max(1, Math.round(numPeople));
  const tipAmount = bill * tip;
  const total = bill + tipAmount;
  const perPerson = roundUp ? Math.ceil((total / people) * 100) / 100 : total / people;
  const tipPerPerson = tipAmount / people;

  return {
    primaryResult: {
      label: people > 1 ? 'Per Person' : 'Total with Tip',
      value: `$${perPerson.toFixed(2)}`,
      subtext: `Tip: $${tipAmount.toFixed(2)} total`,
    },
    details: [
      { label: 'Bill Amount', value: `$${bill.toFixed(2)}` },
      { label: `Tip (${tipPct}%)`, value: `$${tipAmount.toFixed(2)}` },
      { label: 'Total Bill', value: `$${total.toFixed(2)}`, highlight: true },
      { label: 'Split by', value: `${people} people` },
      { label: 'Per Person Total', value: `$${perPerson.toFixed(2)}`, highlight: true },
      { label: 'Tip Per Person', value: `$${tipPerPerson.toFixed(2)}` },
    ],
    formula: 'Tip = Bill × Rate%  |  Per Person = (Bill + Tip) / People',
  };
}

// =============================================================================
// ELECTRICITY COST
// =============================================================================
export function calculateElectricityCost(
  watts: number, hoursPerDay: number, days: number, ratePerKwh: number
): CalculationOutput {
  const kwh = (watts / 1000) * hoursPerDay * days;
  const cost = kwh * ratePerKwh;
  const dailyKwh = (watts / 1000) * hoursPerDay;
  const dailyCost = dailyKwh * ratePerKwh;
  const monthlyKwh = dailyKwh * 30;
  const monthlyCost = monthlyKwh * ratePerKwh;
  const yearlyKwh = dailyKwh * 365;
  const yearlyCost = yearlyKwh * ratePerKwh;

  return {
    primaryResult: {
      label: `Total Cost (${days} days)`,
      value: `$${cost.toFixed(2)}`,
      subtext: `Energy used: ${kwh.toFixed(2)} kWh`,
    },
    details: [
      { label: 'Power', value: `${watts} W  (${(watts / 1000).toFixed(3)} kW)` },
      { label: 'Usage', value: `${hoursPerDay} hrs/day × ${days} days` },
      { label: 'Energy Used', value: `${kwh.toFixed(3)} kWh` },
      { label: 'Rate', value: `$${ratePerKwh.toFixed(4)}/kWh` },
      { label: `Cost (${days} days)`, value: `$${cost.toFixed(2)}`, highlight: true },
      { label: 'Daily Cost', value: `$${dailyCost.toFixed(3)}` },
      { label: 'Monthly Cost (30 days)', value: `$${monthlyCost.toFixed(2)}` },
      { label: 'Yearly Cost (365 days)', value: `$${yearlyCost.toFixed(2)}` },
    ],
    formula: 'Energy (kWh) = (Watts / 1000) × Hours × Days  |  Cost = kWh × Rate',
  };
}

// =============================================================================
// WIND CHILL
// =============================================================================
export function calculateWindChill(tempF: number, windMph: number): CalculationOutput {
  if (tempF > 50 || windMph < 3) {
    return { primaryResult: { label: 'Wind Chill', value: 'N/A' }, error: 'Wind chill formula applies when temperature ≤ 50°F and wind speed ≥ 3 mph.' };
  }
  const wc = 35.74 + 0.6215 * tempF - 35.75 * Math.pow(windMph, 0.16) + 0.4275 * tempF * Math.pow(windMph, 0.16);
  const tempC = (tempF - 32) * 5 / 9;
  const windKph = windMph * 1.60934;
  const wcC = (wc - 32) * 5 / 9;

  return {
    primaryResult: {
      label: 'Wind Chill Temperature',
      value: `${wc.toFixed(1)}°F  (${wcC.toFixed(1)}°C)`,
      subtext: `Feels ${(tempF - wc).toFixed(1)}°F colder than actual temperature`,
    },
    details: [
      { label: 'Air Temperature', value: `${tempF}°F  (${tempC.toFixed(1)}°C)` },
      { label: 'Wind Speed', value: `${windMph} mph  (${windKph.toFixed(1)} km/h)` },
      { label: 'Wind Chill', value: `${wc.toFixed(1)}°F  (${wcC.toFixed(1)}°C)`, highlight: true },
      { label: 'Perceived Difference', value: `${(tempF - wc).toFixed(1)}°F colder` },
    ],
    formula: 'WC = 35.74 + 0.6215T − 35.75V^0.16 + 0.4275T × V^0.16',
  };
}

// =============================================================================
// HEAT INDEX
// =============================================================================
export function calculateHeatIndex(tempF: number, humidity: number): CalculationOutput {
  if (tempF < 80) {
    const hi = 0.5 * (tempF + 61.0 + (tempF - 68.0) * 1.2 + humidity * 0.094);
    return {
      primaryResult: { label: 'Heat Index', value: `${hi.toFixed(1)}°F` },
      details: [
        { label: 'Temperature', value: `${tempF}°F` },
        { label: 'Relative Humidity', value: `${humidity}%` },
        { label: 'Heat Index', value: `${hi.toFixed(1)}°F`, highlight: true },
      ],
      formula: 'Steadman simple formula (T < 80°F)',
    };
  }

  // Rothfusz regression equation
  const T = tempF, H = humidity;
  let hi = -42.379 + 2.04901523 * T + 10.14333127 * H
    - 0.22475541 * T * H - 0.00683783 * T * T - 0.05391805 * H * H
    + 0.00122874 * T * T * H + 0.00085282 * T * H * H - 0.00000199 * T * T * H * H;

  // Adjustments
  if (H < 13 && T >= 80 && T <= 112) hi -= ((13 - H) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
  if (H > 85 && T >= 80 && T <= 87) hi += ((H - 85) / 10) * ((87 - T) / 5);

  let danger = 'No extreme risk';
  if (hi >= 130) danger = 'Extreme Danger — heat stroke very likely';
  else if (hi >= 103) danger = 'Danger — heat cramps / heat stroke likely';
  else if (hi >= 91) danger = 'Extreme Caution — heat cramps / exhaustion';
  else if (hi >= 80) danger = 'Caution — fatigue possible';

  const hiC = (hi - 32) * 5 / 9;

  return {
    primaryResult: {
      label: 'Heat Index',
      value: `${hi.toFixed(1)}°F  (${hiC.toFixed(1)}°C)`,
      subtext: danger,
    },
    details: [
      { label: 'Temperature', value: `${T}°F  (${((T - 32) * 5 / 9).toFixed(1)}°C)` },
      { label: 'Relative Humidity', value: `${H}%` },
      { label: 'Heat Index', value: `${hi.toFixed(1)}°F  (${hiC.toFixed(1)}°C)`, highlight: true },
      { label: 'Risk Level', value: danger },
    ],
    formula: 'Rothfusz NOAA regression equation (T ≥ 80°F)',
  };
}

// =============================================================================
// PASSWORD GENERATOR (server-safe — uses Math.random, client replaces with crypto)
// =============================================================================
export function generatePassword(
  length: number,
  useUpper: boolean, useLower: boolean,
  useNumbers: boolean, useSymbols: boolean,
  excludeAmbiguous: boolean
): CalculationOutput {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  const ambiguous = 'O0Il1';

  let charset = '';
  if (useUpper) charset += upper;
  if (useLower) charset += lower;
  if (useNumbers) charset += numbers;
  if (useSymbols) charset += symbols;
  if (excludeAmbiguous) charset = charset.split('').filter(c => !ambiguous.includes(c)).join('');

  if (!charset) {
    return { primaryResult: { label: 'Password', value: 'Error' }, error: 'Select at least one character type.' };
  }

  const len = Math.min(128, Math.max(4, length));
  let pwd = '';
  for (let i = 0; i < len; i++) {
    pwd += charset[Math.floor(Math.random() * charset.length)];
  }

  // Estimate entropy
  const entropy = Math.log2(Math.pow(charset.length, len));

  return {
    primaryResult: { label: 'Generated Password', value: pwd },
    details: [
      { label: 'Length', value: `${len} characters` },
      { label: 'Charset Size', value: `${charset.length} characters` },
      { label: 'Entropy', value: `${entropy.toFixed(1)} bits` },
      { label: 'Strength', value: entropy >= 128 ? 'Very Strong' : entropy >= 72 ? 'Strong' : entropy >= 60 ? 'Good' : 'Weak' },
    ],
    formula: 'Entropy = log₂(charsetSize^length)',
  };
}

// =============================================================================
// BMR wrapper
// =============================================================================
export function calculateBMRWrapper(age: number, gender: string, heightCm: number, weightKg: number, activity: number): CalculationOutput {
  const bmr = gender === 'female'
    ? 10 * weightKg + 6.25 * heightCm - 5 * age - 161
    : 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  const tdee = bmr * activity;
  return {
    primaryResult: { label: 'TDEE', value: `${Math.round(tdee)} Cal/day`, subtext: `BMR: ${Math.round(bmr)} Cal/day` },
    details: [
      { label: 'BMR', value: `${Math.round(bmr)} Cal/day` },
      { label: 'TDEE (with activity)', value: `${Math.round(tdee)} Cal/day`, highlight: true },
    ],
    formula: 'BMR (Mifflin-St Jeor) × Activity Factor',
  };
}

// =============================================================================
// BASE64 / URL ENCODING
// =============================================================================
export function encodeDecodeText(
  text: string,
  mode: 'base64_encode' | 'base64_decode' | 'url_encode' | 'url_decode'
): CalculationOutput {
  let output = '';
  try {
    if (mode === 'base64_encode') output = typeof window !== 'undefined' ? btoa(unescape(encodeURIComponent(text))) : Buffer.from(text).toString('base64');
    else if (mode === 'base64_decode') output = typeof window !== 'undefined' ? decodeURIComponent(escape(atob(text))) : Buffer.from(text, 'base64').toString('utf8');
    else if (mode === 'url_encode') output = encodeURIComponent(text);
    else if (mode === 'url_decode') output = decodeURIComponent(text);
  } catch (e: any) {
    return { primaryResult: { label: 'Result', value: 'Error' }, error: `Processing failed: ${e.message}` };
  }

  return {
    primaryResult: { label: 'Output', value: output },
    details: [
      { label: 'Input length', value: `${text.length} characters` },
      { label: 'Output length', value: `${output.length} characters` },
      { label: 'Mode', value: mode.replace(/_/g, ' ') },
    ],
    formula: 'Standard RFC encoding/decoding transformation',
  };
}

// =============================================================================
// ROMAN NUMERAL CONVERTER
// =============================================================================
export function convertRomanNumeral(input: string, mode: 'to_roman' | 'from_roman'): CalculationOutput {
  const toRoman = (num: number): string => {
    const vals = [1000,900,500,400,100,90,50,40,10,9,5,4,1];
    const syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];
    let result = '';
    for (let i = 0; i < vals.length; i++) {
      while (num >= vals[i]) { result += syms[i]; num -= vals[i]; }
    }
    return result;
  };

  const fromRoman = (s: string): number => {
    const map: Record<string, number> = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
    let result = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = map[s[i]], next = map[s[i + 1]];
      if (next && cur < next) result -= cur;
      else result += cur;
    }
    return result;
  };

  if (mode === 'to_roman') {
    const n = parseInt(input, 10);
    if (isNaN(n) || n < 1 || n > 3999) {
      return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'Enter a whole number between 1 and 3999.' };
    }
    const roman = toRoman(n);
    return {
      primaryResult: { label: 'Roman Numeral', value: roman },
      details: [{ label: 'Arabic', value: String(n) }, { label: 'Roman', value: roman, highlight: true }],
      formula: 'Subtractive notation: IV=4, IX=9, XL=40, XC=90, CD=400, CM=900',
    };
  } else {
    const clean = input.trim().toUpperCase();
    const n = fromRoman(clean);
    if (n === 0 || toRoman(n) !== clean) {
      return { primaryResult: { label: 'Result', value: 'Invalid' }, error: 'Invalid Roman numeral. Use I, V, X, L, C, D, M only.' };
    }
    return {
      primaryResult: { label: 'Arabic Number', value: String(n) },
      details: [{ label: 'Roman', value: clean }, { label: 'Arabic', value: String(n), highlight: true }],
      formula: 'Sum roman values, subtract when smaller value precedes larger',
    };
  }
}

// =============================================================================
// BANDWIDTH CALCULATOR
// =============================================================================
export function calculateBandwidth(fileSizeMB: number, speedMbps: number): CalculationOutput {
  const bytes = fileSizeMB * 1e6;
  const bitsPerSec = speedMbps * 1e6;
  const seconds = (bytes * 8) / bitsPerSec;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);

  return {
    primaryResult: {
      label: 'Transfer Time',
      value: mins > 0 ? `${mins}m ${secs}s` : `${seconds.toFixed(2)} seconds`,
    },
    details: [
      { label: 'File Size', value: `${fileSizeMB} MB  (${(fileSizeMB * 8).toFixed(1)} Mb)` },
      { label: 'Connection Speed', value: `${speedMbps} Mbps` },
      { label: 'Transfer Time', value: mins > 0 ? `${mins}m ${secs}s` : `${seconds.toFixed(2)}s`, highlight: true },
      { label: 'Effective Throughput', value: `${(fileSizeMB / seconds).toFixed(2)} MB/s` },
    ],
    formula: 'Time = (File Size in bits) / Speed (bps)',
  };
}

// =============================================================================
// MOLECULAR WEIGHT
// =============================================================================
const ATOMIC_WEIGHTS: Record<string, number> = {
  H: 1.008, He: 4.003, Li: 6.941, Be: 9.012, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982,
  Si: 28.086, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.948, K: 39.098,
  Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Ag: 107.868, Au: 196.967,
  Hg: 200.592, Pb: 207.2, I: 126.904, Br: 79.904,
};

export function calculateMolecularWeight(formula: string): CalculationOutput {
  const tokenize = (f: string): [string, number][] => {
    const tokens: [string, number][] = [];
    let i = 0;
    while (i < f.length) {
      if (f[i] === '(') {
        let j = i + 1, depth = 1;
        while (j < f.length && depth > 0) { if (f[j] === '(') depth++; if (f[j] === ')') depth--; j++; }
        const inner = tokenize(f.slice(i + 1, j - 1));
        let mult = 1;
        let numStr = '';
        while (j < f.length && /\d/.test(f[j])) { numStr += f[j]; j++; }
        if (numStr) mult = parseInt(numStr, 10);
        inner.forEach(([el, cnt]) => tokens.push([el, cnt * mult]));
        i = j;
      } else if (/[A-Z]/.test(f[i])) {
        let el = f[i]; i++;
        while (i < f.length && /[a-z]/.test(f[i])) { el += f[i]; i++; }
        let numStr = '';
        while (i < f.length && /\d/.test(f[i])) { numStr += f[i]; i++; }
        tokens.push([el, numStr ? parseInt(numStr, 10) : 1]);
      } else i++;
    }
    return tokens;
  };

  const tokens = tokenize(formula.trim());
  const composition: Record<string, number> = {};
  for (const [el, cnt] of tokens) {
    composition[el] = (composition[el] || 0) + cnt;
  }

  const unknown = Object.keys(composition).find(el => ATOMIC_WEIGHTS[el] === undefined);
  if (unknown) {
    return { primaryResult: { label: 'Result', value: 'Unknown' }, error: `Unknown element: "${unknown}". Check the formula.` };
  }

  const mw = Object.entries(composition).reduce((sum, [el, cnt]) => sum + ATOMIC_WEIGHTS[el] * cnt, 0);

  return {
    primaryResult: { label: 'Molecular Weight', value: `${mw.toFixed(4)} g/mol` },
    details: [
      { label: 'Formula', value: formula },
      ...Object.entries(composition).map(([el, cnt]) => ({
        label: `${el} × ${cnt}`,
        value: `${(ATOMIC_WEIGHTS[el] * cnt).toFixed(4)} g/mol`,
      })),
      { label: 'Total Molecular Weight', value: `${mw.toFixed(4)} g/mol`, highlight: true },
    ],
    formula: 'MW = Σ (Atomic Weight × Atom Count)',
  };
}

/** GPA Calculator */
export function calculateGPA(gradesInput: string): CalculationOutput {
  // Parse format: "A 3, B+ 4, A- 3" (grade credits)
  const gradePoints: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'D-': 0.7,
    'F': 0.0,
  };

  const lines = gradesInput.split(/[,;\n]+/).map(l => l.trim()).filter(Boolean);
  const courses: { grade: string; credits: number; points: number }[] = [];

  for (const line of lines) {
    const parts = line.split(/\s+/);
    const grade = (parts[0] || '').toUpperCase();
    const credits = parseFloat(parts[1] || '3') || 3;
    const points = gradePoints[grade];
    if (points !== undefined) {
      courses.push({ grade, credits, points });
    }
  }

  if (courses.length === 0) {
    return {
      primaryResult: { label: 'GPA', value: 'No data' },
      error: 'Enter grades in format: "A 3, B+ 4, A- 3" (grade followed by credit hours, comma separated).',
    };
  }

  const totalCredits = courses.reduce((s, c) => s + c.credits, 0);
  const totalQualityPoints = courses.reduce((s, c) => s + c.points * c.credits, 0);
  const gpa = totalQualityPoints / totalCredits;

  let standing: string;
  if (gpa >= 3.9) standing = "Dean's List / Summa Cum Laude";
  else if (gpa >= 3.7) standing = 'Magna Cum Laude';
  else if (gpa >= 3.5) standing = 'Cum Laude';
  else if (gpa >= 3.0) standing = 'Good Standing';
  else if (gpa >= 2.0) standing = 'Satisfactory';
  else standing = 'Academic Probation';

  return {
    primaryResult: {
      label: 'GPA',
      value: gpa.toFixed(2),
      subtext: standing,
    },
    details: [
      { label: 'Cumulative GPA', value: gpa.toFixed(3), highlight: true },
      { label: 'Total Credits', value: String(totalCredits) },
      { label: 'Total Quality Points', value: totalQualityPoints.toFixed(1) },
      { label: 'Academic Standing', value: standing, highlight: true },
      { label: 'Number of Courses', value: String(courses.length) },
      ...courses.map((c, i) => ({
        label: `Course ${i + 1}: ${c.grade}`,
        value: `${c.credits} cr × ${c.points.toFixed(1)} = ${(c.credits * c.points).toFixed(1)}`,
      })),
    ],
    formula: 'GPA = Σ(Grade Points × Credit Hours) / Σ(Credit Hours)',
  };
}

/** Grade Calculator */
export function calculateGrade(
  earned: number,
  total: number,
  mode: string
): CalculationOutput {
  const e = Math.max(0, earned);
  const t = Math.max(0.01, total);
  const pct = (e / t) * 100;

  let grade: string;
  let gpa: number;
  if (pct >= 93) { grade = 'A'; gpa = 4.0; }
  else if (pct >= 90) { grade = 'A-'; gpa = 3.7; }
  else if (pct >= 87) { grade = 'B+'; gpa = 3.3; }
  else if (pct >= 83) { grade = 'B'; gpa = 3.0; }
  else if (pct >= 80) { grade = 'B-'; gpa = 2.7; }
  else if (pct >= 77) { grade = 'C+'; gpa = 2.3; }
  else if (pct >= 73) { grade = 'C'; gpa = 2.0; }
  else if (pct >= 70) { grade = 'C-'; gpa = 1.7; }
  else if (pct >= 67) { grade = 'D+'; gpa = 1.3; }
  else if (pct >= 63) { grade = 'D'; gpa = 1.0; }
  else if (pct >= 60) { grade = 'D-'; gpa = 0.7; }
  else { grade = 'F'; gpa = 0.0; }

  // Points needed for next grade
  const gradeThresholds = [
    { g: 'A', min: 93 }, { g: 'A-', min: 90 }, { g: 'B+', min: 87 },
    { g: 'B', min: 83 }, { g: 'B-', min: 80 }, { g: 'C+', min: 77 },
    { g: 'C', min: 73 }, { g: 'C-', min: 70 }, { g: 'D+', min: 67 },
    { g: 'D', min: 63 }, { g: 'D-', min: 60 },
  ];
  const nextUp = gradeThresholds.find(th => th.min > pct);
  const pointsNeeded = nextUp ? Math.ceil((nextUp.min / 100) * t - e) : 0;

  return {
    primaryResult: {
      label: 'Letter Grade',
      value: grade,
      subtext: `${pct.toFixed(1)}% — GPA: ${gpa.toFixed(1)}`,
    },
    details: [
      { label: 'Score', value: `${e} / ${t}` },
      { label: 'Percentage', value: `${pct.toFixed(2)}%`, highlight: true },
      { label: 'Letter Grade', value: grade, highlight: true },
      { label: 'GPA Points', value: gpa.toFixed(1) },
      ...(nextUp ? [{ label: `Points to ${nextUp.g}`, value: `${pointsNeeded} more points needed` }] : []),
      { label: 'Pass/Fail', value: pct >= 60 ? 'Pass' : 'Fail' },
    ],
    formula: 'Percentage = (Points Earned / Total Points) × 100',
  };
}

/** Cooking Measurement Converter */
export function calculateCookingConversion(
  amount: number,
  fromUnit: string,
  toUnit: string
): CalculationOutput {
  // All in mL (milliliters)
  const cookingUnits: Record<string, number> = {
    tsp: 4.929, tbsp: 14.787, floz: 29.574,
    cup: 236.588, pint: 473.176, quart: 946.353,
    gallon: 3785.41, ml: 1, l: 1000,
    'stick-butter': 118.294,
  };

  const from = cookingUnits[fromUnit];
  const to = cookingUnits[toUnit];

  if (!from || !to) {
    return {
      primaryResult: { label: 'Result', value: 'Invalid unit' },
      error: 'Unknown unit. Supported: tsp, tbsp, floz, cup, pint, quart, gallon, ml, l',
    };
  }

  const a = Math.max(0, amount);
  const mlValue = a * from;
  const result = mlValue / to;

  // Common equivalents
  const equivalents = Object.entries(cookingUnits)
    .filter(([u]) => u !== fromUnit && u !== 'stick-butter')
    .map(([unit, factor]) => ({
      label: unit.toUpperCase(),
      value: `${(mlValue / factor).toFixed(3).replace(/\.?0+$/, '')}`,
    }));

  return {
    primaryResult: {
      label: 'Converted Amount',
      value: `${result.toFixed(3).replace(/\.?0+$/, '')} ${toUnit}`,
      subtext: `${a} ${fromUnit} = ${result.toFixed(3).replace(/\.?0+$/, '')} ${toUnit}`,
    },
    details: [
      { label: 'Input', value: `${a} ${fromUnit}` },
      { label: 'Result', value: `${result.toFixed(4).replace(/\.?0+$/, '')} ${toUnit}`, highlight: true },
      { label: 'In Milliliters', value: `${mlValue.toFixed(2)} mL` },
      ...equivalents.slice(0, 8),
    ],
    formula: 'Convert to mL, then from mL to target unit',
  };
}

/** Time Zone Converter */
export function calculateTimezone(
  timeStr: string,
  fromOffset: number,
  toOffset: number
): CalculationOutput {
  const parts = timeStr.split(':');
  let hour = parseInt(parts[0] || '12', 10);
  let min = parseInt(parts[1] || '0', 10);
  if (isNaN(hour)) hour = 12;
  if (isNaN(min)) min = 0;

  const diff = toOffset - fromOffset;
  let newHour = hour + diff;
  let dayChange = '';

  if (newHour >= 24) { newHour -= 24; dayChange = ' (next day)'; }
  else if (newHour < 0) { newHour += 24; dayChange = ' (previous day)'; }

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
  };

  const formatOffset = (off: number) => {
    const sign = off >= 0 ? '+' : '-';
    const abs = Math.abs(off);
    const h = Math.floor(abs);
    const m = (abs - h) * 60;
    return `UTC${sign}${h}${m > 0 ? `:${m.toString().padStart(2, '0')}` : ''}`;
  };

  return {
    primaryResult: {
      label: 'Converted Time',
      value: `${formatTime(newHour, min)}${dayChange}`,
      subtext: `${formatOffset(fromOffset)} → ${formatOffset(toOffset)}`,
    },
    details: [
      { label: 'Source Time', value: `${formatTime(hour, min)} (${formatOffset(fromOffset)})` },
      { label: 'Converted Time', value: `${formatTime(newHour, min)}${dayChange} (${formatOffset(toOffset)})`, highlight: true },
      { label: 'Time Difference', value: `${diff >= 0 ? '+' : ''}${diff} hours` },
    ],
    formula: 'New Time = Original Time + (Target Offset − Source Offset)',
  };
}
