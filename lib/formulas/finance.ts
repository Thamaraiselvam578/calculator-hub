import { CalculationOutput } from '../calculators/types';

/** Standard loan/mortgage monthly payment with amortization table */
export function calculateStandardLoan(
  principal: number,
  annualRate: number,
  years: number,
  extraPayment = 0
): CalculationOutput {
  const p = Math.max(0, principal);
  const r = Math.max(0, annualRate) / 100 / 12;
  const n = Math.max(1, Math.round(years * 12));
  const extra = Math.max(0, extraPayment);

  if (p === 0) {
    return { primaryResult: { label: 'Monthly Payment', value: '$0.00' } };
  }

  let monthlyPayment: number;
  if (r === 0) {
    monthlyPayment = p / n;
  } else {
    monthlyPayment = p * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }

  const totalPayment = monthlyPayment * n;
  const totalInterest = totalPayment - p;

  // Build amortization table (cap at 360 rows for UI)
  const tableHeaders = ['#', 'Payment', 'Principal', 'Interest', 'Balance'];
  const tableRows: Record<string, string>[] = [];
  let balance = p;
  let actualMonths = 0;
  let actualTotalInterest = 0;

  for (let i = 1; i <= n && balance > 0.01; i++) {
    const intPart = balance * r;
    const prinPart = Math.min(balance, monthlyPayment - intPart + extra);
    balance = Math.max(0, balance - prinPart);
    actualTotalInterest += intPart;
    actualMonths = i;
    if (i <= 360) {
      tableRows.push({
        '#': String(i),
        'Payment': `$${(monthlyPayment + extra).toFixed(2)}`,
        'Principal': `$${prinPart.toFixed(2)}`,
        'Interest': `$${intPart.toFixed(2)}`,
        'Balance': `$${balance.toFixed(2)}`,
      });
    }
  }

  return {
    primaryResult: {
      label: 'Monthly Payment',
      value: `$${(monthlyPayment + extra).toFixed(2)}`,
      subtext: `Total interest: $${totalInterest.toFixed(2)}`,
    },
    details: [
      { label: 'Loan Amount', value: `$${p.toLocaleString()}` },
      { label: 'Monthly Payment', value: `$${monthlyPayment.toFixed(2)}`, highlight: true },
      { label: 'Total of Payments', value: `$${(monthlyPayment * actualMonths).toFixed(2)}` },
      { label: 'Total Interest Paid', value: `$${actualTotalInterest.toFixed(2)}` },
      { label: 'Payoff Months', value: `${actualMonths} months` },
    ],
    tableHeaders,
    tableRows,
    formula: 'M = P × [r(1+r)ⁿ] / [(1+r)ⁿ - 1]',
  };
}

/** Compound interest with optional monthly contributions */
export function calculateCompoundInterest(
  principal: number,
  annualRate: number,
  years: number,
  monthlyContribution = 0,
  compoundsPerYear = 12
): CalculationOutput {
  const p = Math.max(0, principal);
  const r = Math.max(0, annualRate) / 100;
  const t = Math.max(0, years);
  const n = compoundsPerYear;
  const c = Math.max(0, monthlyContribution);
  const periodsPerYear = 12;

  let balance = p;
  const tableHeaders = ['Year', 'Start Balance', 'Contributions', 'Interest', 'End Balance'];
  const tableRows: Record<string, string>[] = [];
  let totalContrib = p;

  for (let yr = 1; yr <= Math.ceil(t); yr++) {
    const yearMonths = yr <= Math.floor(t) ? 12 : Math.round((t % 1) * 12);
    const mths = yr <= Math.floor(t) ? 12 : yearMonths;
    if (mths === 0) break;
    const startBal = balance;
    let yearInterest = 0;
    for (let m = 0; m < mths; m++) {
      const intEarned = balance * (r / n);
      balance = balance * (1 + r / n) + c;
      yearInterest += intEarned;
    }
    totalContrib += c * mths;
    tableRows.push({
      'Year': String(yr),
      'Start Balance': `$${startBal.toFixed(2)}`,
      'Contributions': `$${(c * mths).toFixed(2)}`,
      'Interest': `$${yearInterest.toFixed(2)}`,
      'End Balance': `$${balance.toFixed(2)}`,
    });
  }

  const totalInterest = balance - totalContrib;

  return {
    primaryResult: {
      label: 'Final Balance',
      value: `$${balance.toFixed(2)}`,
      subtext: `Interest earned: $${totalInterest.toFixed(2)}`,
    },
    details: [
      { label: 'Initial Deposit', value: `$${p.toLocaleString()}` },
      { label: 'Total Contributions', value: `$${totalContrib.toFixed(2)}` },
      { label: 'Total Interest Earned', value: `$${totalInterest.toFixed(2)}`, highlight: true },
      { label: 'Final Balance', value: `$${balance.toFixed(2)}`, highlight: true },
    ],
    tableHeaders,
    tableRows,
    formula: 'A = P(1 + r/n)^(nt) + C × [((1 + r/n)^(nt) - 1) / (r/n)]',
  };
}

/** Simple interest */
export function calculateSimpleInterest(
  principal: number,
  annualRate: number,
  years: number
): CalculationOutput {
  const p = Math.max(0, principal);
  const r = Math.max(0, annualRate) / 100;
  const t = Math.max(0, years);
  const interest = p * r * t;
  const total = p + interest;

  return {
    primaryResult: {
      label: 'Total Amount',
      value: `$${total.toFixed(2)}`,
      subtext: `Interest earned: $${interest.toFixed(2)}`,
    },
    details: [
      { label: 'Principal', value: `$${p.toLocaleString()}` },
      { label: 'Interest Rate', value: `${(annualRate).toFixed(2)}% per year` },
      { label: 'Time Period', value: `${t} years` },
      { label: 'Simple Interest', value: `$${interest.toFixed(2)}`, highlight: true },
      { label: 'Total Amount', value: `$${total.toFixed(2)}`, highlight: true },
    ],
    formula: 'I = P × R × T',
  };
}

/** Return on Investment */
export function calculateROI(cost: number, finalValue: number): CalculationOutput {
  const c = Math.max(0.01, cost);
  const fv = Math.max(0, finalValue);
  const gain = fv - c;
  const roi = (gain / c) * 100;

  return {
    primaryResult: {
      label: 'Return on Investment',
      value: `${roi.toFixed(2)}%`,
      subtext: gain >= 0 ? `Net gain: $${gain.toFixed(2)}` : `Net loss: $${Math.abs(gain).toFixed(2)}`,
    },
    details: [
      { label: 'Initial Investment', value: `$${c.toFixed(2)}` },
      { label: 'Final Value', value: `$${fv.toFixed(2)}` },
      { label: 'Net Gain / Loss', value: `$${gain.toFixed(2)}` },
      { label: 'ROI', value: `${roi.toFixed(2)}%`, highlight: true },
    ],
    formula: 'ROI = [(Final Value − Cost) / Cost] × 100%',
  };
}

/** Gross Profit Margin */
export function calculateMargin(revenue: number, cost: number): CalculationOutput {
  const r = Math.max(0.01, revenue);
  const c = Math.max(0, cost);
  const grossProfit = r - c;
  const margin = (grossProfit / r) * 100;
  const markup = cost > 0 ? (grossProfit / c) * 100 : 0;

  return {
    primaryResult: {
      label: 'Gross Profit Margin',
      value: `${margin.toFixed(2)}%`,
    },
    details: [
      { label: 'Revenue', value: `$${r.toFixed(2)}` },
      { label: 'Cost', value: `$${c.toFixed(2)}` },
      { label: 'Gross Profit', value: `$${grossProfit.toFixed(2)}` },
      { label: 'Profit Margin', value: `${margin.toFixed(2)}%`, highlight: true },
      { label: 'Markup', value: `${markup.toFixed(2)}%` },
    ],
    formula: 'Margin = [(Revenue − Cost) / Revenue] × 100%',
  };
}

/** Debt-to-Income Ratio */
export function calculateDTI(monthlyDebt: number, grossMonthlyIncome: number): CalculationOutput {
  const d = Math.max(0, monthlyDebt);
  const i = Math.max(0.01, grossMonthlyIncome);
  const dti = (d / i) * 100;
  let status = 'Excellent (< 36%)';
  if (dti > 50) status = 'Very High (> 50%) — Difficulty qualifying for loans';
  else if (dti > 43) status = 'High (43–50%) — Risky for lenders';
  else if (dti > 36) status = 'Acceptable (36–43%)';

  return {
    primaryResult: {
      label: 'Debt-to-Income Ratio',
      value: `${dti.toFixed(1)}%`,
      subtext: status,
    },
    details: [
      { label: 'Monthly Debt Payments', value: `$${d.toFixed(2)}` },
      { label: 'Gross Monthly Income', value: `$${i.toFixed(2)}` },
      { label: 'DTI Ratio', value: `${dti.toFixed(1)}%`, highlight: true },
      { label: 'Status', value: status },
    ],
    formula: 'DTI = (Monthly Debt / Gross Monthly Income) × 100%',
  };
}

/** Sales Tax calculator */
export function calculateSalesTax(price: number, taxRate: number, mode: 'add' | 'extract' = 'add'): CalculationOutput {
  const p = Math.max(0, price);
  const t = Math.max(0, taxRate) / 100;
  let beforeTax: number, taxAmount: number, afterTax: number;

  if (mode === 'add') {
    beforeTax = p;
    taxAmount = p * t;
    afterTax = p + taxAmount;
  } else {
    afterTax = p;
    beforeTax = p / (1 + t);
    taxAmount = p - beforeTax;
  }

  return {
    primaryResult: {
      label: mode === 'add' ? 'Total Price with Tax' : 'Pre-Tax Price',
      value: `$${(mode === 'add' ? afterTax : beforeTax).toFixed(2)}`,
    },
    details: [
      { label: 'Pre-Tax Price', value: `$${beforeTax.toFixed(2)}` },
      { label: `Tax (${taxRate}%)`, value: `$${taxAmount.toFixed(2)}` },
      { label: 'After-Tax Total', value: `$${afterTax.toFixed(2)}`, highlight: true },
    ],
    formula: mode === 'add' ? 'Total = Price × (1 + Tax Rate)' : 'Pre-Tax = Total / (1 + Tax Rate)',
  };
}

/** Credit card payoff */
export function calculateCreditCardPayoff(
  balance: number,
  apr: number,
  monthlyPayment: number
): CalculationOutput {
  const b = Math.max(0, balance);
  const r = Math.max(0, apr) / 100 / 12;
  const mp = Math.max(0, monthlyPayment);
  const minRequired = b * r * 1.01;

  if (mp <= b * r && b > 0) {
    return {
      primaryResult: { label: 'Months to Payoff', value: 'Never' },
      error: `Payment of $${mp.toFixed(2)} is too low to cover interest. Minimum needed: $${(minRequired).toFixed(2)}.`,
    };
  }

  let rem = b;
  let months = 0;
  let totalInterest = 0;
  while (rem > 0.01 && months < 1200) {
    const intCharge = rem * r;
    rem = rem + intCharge - mp;
    totalInterest += intCharge;
    months++;
  }

  const years = Math.floor(months / 12);
  const mths = months % 12;
  const label = years > 0 ? `${years}y ${mths}m` : `${mths} months`;

  return {
    primaryResult: {
      label: 'Months to Pay Off',
      value: label,
      subtext: `Total interest: $${totalInterest.toFixed(2)}`,
    },
    details: [
      { label: 'Current Balance', value: `$${b.toFixed(2)}` },
      { label: 'APR', value: `${apr}%` },
      { label: 'Monthly Payment', value: `$${mp.toFixed(2)}` },
      { label: 'Payoff Time', value: label, highlight: true },
      { label: 'Total Interest Paid', value: `$${totalInterest.toFixed(2)}`, highlight: true },
      { label: 'Total Paid', value: `$${(b + totalInterest).toFixed(2)}` },
    ],
    formula: 'n = -log(1 - r × B / P) / log(1 + r)',
  };
}

/** Salary / Hourly to Annual converter */
export function calculateSalary(
  amount: number,
  fromPeriod: 'hourly' | 'weekly' | 'biweekly' | 'monthly' | 'annual',
  hoursPerWeek = 40
): CalculationOutput {
  const a = Math.max(0, amount);
  const hpw = Math.max(1, hoursPerWeek);
  let annual: number;
  if (fromPeriod === 'hourly') annual = a * hpw * 52;
  else if (fromPeriod === 'weekly') annual = a * 52;
  else if (fromPeriod === 'biweekly') annual = a * 26;
  else if (fromPeriod === 'monthly') annual = a * 12;
  else annual = a;

  return {
    primaryResult: {
      label: 'Annual Salary',
      value: `$${annual.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    },
    details: [
      { label: 'Annual', value: `$${annual.toFixed(2)}`, highlight: true },
      { label: 'Monthly (÷12)', value: `$${(annual / 12).toFixed(2)}` },
      { label: 'Bi-Weekly (÷26)', value: `$${(annual / 26).toFixed(2)}` },
      { label: 'Weekly (÷52)', value: `$${(annual / 52).toFixed(2)}` },
      { label: 'Daily (÷260)', value: `$${(annual / 260).toFixed(2)}` },
      { label: 'Hourly (÷2080)', value: `$${(annual / 2080).toFixed(2)}` },
    ],
    formula: 'Annual = Hourly × Hours/Week × 52',
  };
}

/** Percentage / discount calculator */
export function calculatePercentage(
  mode: 'whatIsXofY' | 'xIsWhatPercentOfY' | 'percentChange' | 'percentOff',
  a: number,
  b: number
): CalculationOutput {
  let result: number;
  let label: string;
  let formula: string;

  if (mode === 'whatIsXofY') {
    result = (a / 100) * b;
    label = `${a}% of ${b}`;
    formula = 'Result = (X / 100) × Y';
  } else if (mode === 'xIsWhatPercentOfY') {
    result = b === 0 ? 0 : (a / b) * 100;
    label = `${a} is ${result.toFixed(2)}% of ${b}`;
    formula = 'Percent = (X / Y) × 100';
  } else if (mode === 'percentChange') {
    result = a === 0 ? 0 : ((b - a) / Math.abs(a)) * 100;
    label = `${result >= 0 ? '+' : ''}${result.toFixed(2)}% change`;
    formula = 'Change = ((New − Old) / |Old|) × 100';
  } else {
    result = b * (1 - a / 100);
    label = `Price after ${a}% off`;
    formula = 'Final = Original × (1 − Discount%)';
  }

  return {
    primaryResult: {
      label,
      value: mode === 'xIsWhatPercentOfY' || mode === 'percentChange'
        ? `${result.toFixed(4)}%`
        : `$${result.toFixed(2)}`,
    },
    details: [
      { label: 'Input A', value: String(a) },
      { label: 'Input B', value: String(b) },
      { label: 'Result', value: mode === 'xIsWhatPercentOfY' || mode === 'percentChange' ? `${result.toFixed(4)}%` : result.toFixed(2), highlight: true },
    ],
    formula,
  };
}

/** Auto Lease calculator */
export function calculateAutoLease(
  vehiclePrice: number,
  residualPct: number,
  moneyFactor: number,
  leaseTerm: number,
  downPayment = 0,
  salesTaxRate = 0
): CalculationOutput {
  const cap = vehiclePrice - downPayment;
  const residual = vehiclePrice * (residualPct / 100);
  const depreciation = (cap - residual) / leaseTerm;
  const financeCharge = (cap + residual) * moneyFactor;
  const basePayment = depreciation + financeCharge;
  const taxAmount = basePayment * (salesTaxRate / 100);
  const totalPayment = basePayment + taxAmount;
  const totalLeaseCost = totalPayment * leaseTerm + downPayment;

  return {
    primaryResult: {
      label: 'Monthly Lease Payment',
      value: `$${totalPayment.toFixed(2)}`,
      subtext: `Total lease cost: $${totalLeaseCost.toFixed(2)}`,
    },
    details: [
      { label: 'Vehicle Price', value: `$${vehiclePrice.toFixed(2)}` },
      { label: 'Capitalized Cost', value: `$${cap.toFixed(2)}` },
      { label: 'Residual Value', value: `$${residual.toFixed(2)}` },
      { label: 'Monthly Depreciation', value: `$${depreciation.toFixed(2)}` },
      { label: 'Finance Charge', value: `$${financeCharge.toFixed(2)}` },
      { label: 'Base Monthly Payment', value: `$${basePayment.toFixed(2)}` },
      { label: 'Tax per Month', value: `$${taxAmount.toFixed(2)}` },
      { label: 'Total Monthly Payment', value: `$${totalPayment.toFixed(2)}`, highlight: true },
      { label: 'Total Lease Cost', value: `$${totalLeaseCost.toFixed(2)}`, highlight: true },
    ],
    formula: 'Payment = Depreciation + Finance Charge + Tax',
  };
}

/** CD (Certificate of Deposit) calculator */
export function calculateCD(
  principal: number,
  annualRate: number,
  termMonths: number,
  compoundsPerYear = 12
): CalculationOutput {
  const p = Math.max(0, principal);
  const r = Math.max(0, annualRate) / 100;
  const t = Math.max(0, termMonths) / 12;
  const n = compoundsPerYear;
  const amount = p * Math.pow(1 + r / n, n * t);
  const interest = amount - p;
  const apy = (Math.pow(1 + r / n, n) - 1) * 100;

  return {
    primaryResult: {
      label: 'Maturity Value',
      value: `$${amount.toFixed(2)}`,
      subtext: `Interest earned: $${interest.toFixed(2)}`,
    },
    details: [
      { label: 'Principal', value: `$${p.toLocaleString()}` },
      { label: 'Annual Rate', value: `${annualRate}%` },
      { label: 'APY', value: `${apy.toFixed(3)}%` },
      { label: 'Term', value: `${termMonths} months` },
      { label: 'Interest Earned', value: `$${interest.toFixed(2)}`, highlight: true },
      { label: 'Maturity Value', value: `$${amount.toFixed(2)}`, highlight: true },
    ],
    formula: 'A = P(1 + r/n)^(nt)',
  };
}

/** Present Value */
export function calculatePresentValue(futureValue: number, rate: number, periods: number): CalculationOutput {
  const fv = futureValue;
  const r = rate / 100;
  const n = Math.max(1, periods);
  const pv = fv / Math.pow(1 + r, n);
  const discount = fv - pv;

  return {
    primaryResult: { label: 'Present Value', value: `$${pv.toFixed(2)}` },
    details: [
      { label: 'Future Value', value: `$${fv.toFixed(2)}` },
      { label: 'Discount Rate', value: `${rate}% per period` },
      { label: 'Periods', value: String(n) },
      { label: 'Present Value', value: `$${pv.toFixed(2)}`, highlight: true },
      { label: 'Total Discount', value: `$${discount.toFixed(2)}` },
    ],
    formula: 'PV = FV / (1 + r)^n',
  };
}

/** Future Value */
export function calculateFutureValue(presentValue: number, rate: number, periods: number): CalculationOutput {
  const pv = presentValue;
  const r = rate / 100;
  const n = Math.max(1, periods);
  const fv = pv * Math.pow(1 + r, n);
  const growth = fv - pv;

  return {
    primaryResult: { label: 'Future Value', value: `$${fv.toFixed(2)}` },
    details: [
      { label: 'Present Value', value: `$${pv.toFixed(2)}` },
      { label: 'Growth Rate', value: `${rate}% per period` },
      { label: 'Periods', value: String(n) },
      { label: 'Total Growth', value: `$${growth.toFixed(2)}` },
      { label: 'Future Value', value: `$${fv.toFixed(2)}`, highlight: true },
    ],
    formula: 'FV = PV × (1 + r)^n',
  };
}

/** VAT calculator */
export function calculateVAT(amount: number, vatRate: number, mode: 'exclusive' | 'inclusive' = 'exclusive'): CalculationOutput {
  const a = Math.max(0, amount);
  const v = Math.max(0, vatRate) / 100;
  let net: number, vat: number, gross: number;

  if (mode === 'exclusive') {
    net = a;
    vat = a * v;
    gross = a + vat;
  } else {
    gross = a;
    net = a / (1 + v);
    vat = a - net;
  }

  return {
    primaryResult: {
      label: mode === 'exclusive' ? 'Total (with VAT)' : 'Net (excl. VAT)',
      value: `$${(mode === 'exclusive' ? gross : net).toFixed(2)}`,
    },
    details: [
      { label: 'Net Amount', value: `$${net.toFixed(2)}` },
      { label: `VAT (${vatRate}%)`, value: `$${vat.toFixed(2)}` },
      { label: 'Gross Amount', value: `$${gross.toFixed(2)}`, highlight: true },
    ],
    formula: mode === 'exclusive' ? 'Gross = Net × (1 + VAT Rate)' : 'Net = Gross / (1 + VAT Rate)',
  };
}

/** Tip calculator */
export function calculateTip(billAmount: number, tipPct: number, numPeople: number): CalculationOutput {
  const bill = Math.max(0, billAmount);
  const tip = Math.max(0, tipPct) / 100;
  const people = Math.max(1, Math.round(numPeople));
  const tipAmount = bill * tip;
  const total = bill + tipAmount;
  const perPerson = total / people;
  const tipPerPerson = tipAmount / people;

  return {
    primaryResult: {
      label: people > 1 ? 'Amount Per Person' : 'Total with Tip',
      value: `$${(people > 1 ? perPerson : total).toFixed(2)}`,
      subtext: `Tip amount: $${tipAmount.toFixed(2)}`,
    },
    details: [
      { label: 'Bill Amount', value: `$${bill.toFixed(2)}` },
      { label: `Tip (${tipPct}%)`, value: `$${tipAmount.toFixed(2)}` },
      { label: 'Total Bill', value: `$${total.toFixed(2)}`, highlight: true },
      { label: 'Number of People', value: String(people) },
      { label: 'Tip Per Person', value: `$${tipPerPerson.toFixed(2)}` },
      { label: 'Amount Per Person', value: `$${perPerson.toFixed(2)}`, highlight: true },
    ],
    formula: 'Tip = Bill × Tip%; Per Person = Total / People',
  };
}

/** Commission calculator */
export function calculateCommission(salesAmount: number, commissionRate: number, baseSalary = 0): CalculationOutput {
  const s = Math.max(0, salesAmount);
  const r = Math.max(0, commissionRate) / 100;
  const base = Math.max(0, baseSalary);
  const commission = s * r;
  const total = base + commission;

  return {
    primaryResult: {
      label: 'Commission Earned',
      value: `$${commission.toFixed(2)}`,
      subtext: base > 0 ? `Total earnings: $${total.toFixed(2)}` : undefined,
    },
    details: [
      { label: 'Sales Amount', value: `$${s.toLocaleString()}` },
      { label: `Commission Rate (${commissionRate}%)`, value: `$${commission.toFixed(2)}` },
      { label: 'Base Salary', value: `$${base.toFixed(2)}` },
      { label: 'Total Earnings', value: `$${total.toFixed(2)}`, highlight: true },
    ],
    formula: 'Commission = Sales × Rate',
  };
}

/** Discount / Percent Off calculator */
export function calculateDiscount(originalPrice: number, discountPct: number, salesTaxPct = 0): CalculationOutput {
  const orig = Math.max(0, originalPrice);
  const disc = Math.min(100, Math.max(0, discountPct));
  const tax = Math.max(0, salesTaxPct) / 100;
  const discAmount = orig * (disc / 100);
  const afterDisc = orig - discAmount;
  const taxAmount = afterDisc * tax;
  const finalPrice = afterDisc + taxAmount;

  return {
    primaryResult: {
      label: 'Final Price',
      value: `$${finalPrice.toFixed(2)}`,
      subtext: `You save: $${discAmount.toFixed(2)}`,
    },
    details: [
      { label: 'Original Price', value: `$${orig.toFixed(2)}` },
      { label: `Discount (${disc}%)`, value: `-$${discAmount.toFixed(2)}` },
      { label: 'Price After Discount', value: `$${afterDisc.toFixed(2)}` },
      { label: `Sales Tax (${salesTaxPct}%)`, value: `$${taxAmount.toFixed(2)}` },
      { label: 'Final Price', value: `$${finalPrice.toFixed(2)}`, highlight: true },
      { label: 'Total Savings', value: `$${discAmount.toFixed(2)}`, highlight: true },
    ],
    formula: 'Final = Original × (1 − Discount%) × (1 + Tax%)',
  };
}

/** Net Worth Calculator */
export function calculateNetWorth(
  cashSavings: number,
  investments: number,
  realEstate: number,
  otherAssets: number,
  mortgageDebt: number,
  studentLoans: number,
  creditCards: number,
  otherDebts: number
): CalculationOutput {
  const totalAssets = cashSavings + investments + realEstate + otherAssets;
  const totalLiabilities = mortgageDebt + studentLoans + creditCards + otherDebts;
  const netWorth = totalAssets - totalLiabilities;
  const debtRatio = totalAssets > 0 ? (totalLiabilities / totalAssets * 100) : 0;

  return {
    primaryResult: {
      label: 'Net Worth',
      value: `$${netWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: netWorth >= 0 ? 'Positive net worth' : 'Negative net worth — liabilities exceed assets',
    },
    details: [
      { label: 'Total Assets', value: `$${totalAssets.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, highlight: true },
      { label: '  Cash & Savings', value: `$${cashSavings.toFixed(2)}`, indent: true },
      { label: '  Investments', value: `$${investments.toFixed(2)}`, indent: true },
      { label: '  Real Estate', value: `$${realEstate.toFixed(2)}`, indent: true },
      { label: '  Other Assets', value: `$${otherAssets.toFixed(2)}`, indent: true },
      { label: 'Total Liabilities', value: `$${totalLiabilities.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, highlight: true },
      { label: '  Mortgage', value: `$${mortgageDebt.toFixed(2)}`, indent: true },
      { label: '  Student Loans', value: `$${studentLoans.toFixed(2)}`, indent: true },
      { label: '  Credit Cards', value: `$${creditCards.toFixed(2)}`, indent: true },
      { label: '  Other Debts', value: `$${otherDebts.toFixed(2)}`, indent: true },
      { label: 'Net Worth', value: `$${netWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, highlight: true },
      { label: 'Debt-to-Asset Ratio', value: `${debtRatio.toFixed(1)}%` },
    ],
    formula: 'Net Worth = Total Assets − Total Liabilities',
  };
}

/** Break-Even Calculator */
export function calculateBreakEven(
  fixedCosts: number,
  pricePerUnit: number,
  variableCostPerUnit: number
): CalculationOutput {
  const fc = Math.max(0, fixedCosts);
  const ppu = Math.max(0.01, pricePerUnit);
  const vcpu = Math.max(0, variableCostPerUnit);

  if (ppu <= vcpu) {
    return {
      primaryResult: { label: 'Break-Even Point', value: 'N/A' },
      error: 'Price per unit must be greater than variable cost per unit to reach break-even.',
    };
  }

  const contributionMargin = ppu - vcpu;
  const breakEvenUnits = Math.ceil(fc / contributionMargin);
  const breakEvenRevenue = breakEvenUnits * ppu;
  const marginPct = (contributionMargin / ppu) * 100;

  return {
    primaryResult: {
      label: 'Break-Even Point',
      value: `${breakEvenUnits.toLocaleString()} units`,
      subtext: `Revenue needed: $${breakEvenRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    },
    details: [
      { label: 'Fixed Costs', value: `$${fc.toFixed(2)}` },
      { label: 'Price per Unit', value: `$${ppu.toFixed(2)}` },
      { label: 'Variable Cost per Unit', value: `$${vcpu.toFixed(2)}` },
      { label: 'Contribution Margin per Unit', value: `$${contributionMargin.toFixed(2)}`, highlight: true },
      { label: 'Contribution Margin %', value: `${marginPct.toFixed(1)}%` },
      { label: 'Break-Even Units', value: breakEvenUnits.toLocaleString(), highlight: true },
      { label: 'Break-Even Revenue', value: `$${breakEvenRevenue.toFixed(2)}`, highlight: true },
    ],
    formula: 'Break-Even Units = Fixed Costs / (Price per Unit − Variable Cost per Unit)',
  };
}

/** Profit Margin Calculator */
export function calculateProfitMargin(
  revenue: number,
  costOfGoods: number,
  operatingExpenses: number
): CalculationOutput {
  const rev = Math.max(0.01, revenue);
  const cogs = Math.max(0, costOfGoods);
  const opex = Math.max(0, operatingExpenses);

  const grossProfit = rev - cogs;
  const grossMargin = (grossProfit / rev) * 100;
  const operatingProfit = grossProfit - opex;
  const operatingMargin = (operatingProfit / rev) * 100;
  const netProfit = operatingProfit;
  const netMargin = (netProfit / rev) * 100;
  const markup = cogs > 0 ? (grossProfit / cogs) * 100 : 0;

  return {
    primaryResult: {
      label: 'Gross Profit Margin',
      value: `${grossMargin.toFixed(2)}%`,
      subtext: `Gross Profit: $${grossProfit.toFixed(2)}`,
    },
    details: [
      { label: 'Revenue', value: `$${rev.toFixed(2)}` },
      { label: 'Cost of Goods Sold', value: `$${cogs.toFixed(2)}` },
      { label: 'Gross Profit', value: `$${grossProfit.toFixed(2)}`, highlight: true },
      { label: 'Gross Margin', value: `${grossMargin.toFixed(2)}%`, highlight: true },
      { label: 'Operating Expenses', value: `$${opex.toFixed(2)}` },
      { label: 'Operating Profit', value: `$${operatingProfit.toFixed(2)}` },
      { label: 'Operating Margin', value: `${operatingMargin.toFixed(2)}%` },
      { label: 'Net Profit', value: `$${netProfit.toFixed(2)}`, highlight: true },
      { label: 'Net Margin', value: `${netMargin.toFixed(2)}%`, highlight: true },
      { label: 'Markup %', value: `${markup.toFixed(2)}%` },
    ],
    formula: 'Profit Margin = ((Revenue − Costs) / Revenue) × 100',
  };
}

/** Paycheck / Hourly Calculator */
export function calculatePaycheck(
  grossPay: number,
  payFrequency: string,
  federalTaxRate: number,
  stateTaxRate: number,
  deductions: number
): CalculationOutput {
  const gross = Math.max(0, grossPay);
  const fedRate = Math.max(0, federalTaxRate) / 100;
  const stateRate = Math.max(0, stateTaxRate) / 100;
  const deduct = Math.max(0, deductions);

  // Annualize based on frequency
  const freqMultiplier: Record<string, number> = {
    weekly: 52,
    biweekly: 26,
    semimonthly: 24,
    monthly: 12,
    annually: 1,
  };
  const mult = freqMultiplier[payFrequency] || 26;
  const annualGross = gross * mult;
  const annualDeductions = deduct * mult;

  const federalTax = annualGross * fedRate;
  const stateTax = annualGross * stateRate;
  const socialSecurity = Math.min(annualGross, 168600) * 0.062; // 2024 cap
  const medicare = annualGross * 0.0145;
  const totalTax = federalTax + stateTax + socialSecurity + medicare;
  const annualNet = annualGross - totalTax - annualDeductions;
  const perPaycheck = annualNet / mult;
  const hourly = annualNet / 2080;

  return {
    primaryResult: {
      label: 'Take-Home per Paycheck',
      value: `$${perPaycheck.toFixed(2)}`,
      subtext: `Annual net: $${annualNet.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    },
    details: [
      { label: 'Gross Pay (per period)', value: `$${gross.toFixed(2)}` },
      { label: 'Annual Gross', value: `$${annualGross.toFixed(2)}`, highlight: true },
      { label: 'Federal Tax', value: `-$${federalTax.toFixed(2)}` },
      { label: 'State Tax', value: `-$${stateTax.toFixed(2)}` },
      { label: 'Social Security (6.2%)', value: `-$${socialSecurity.toFixed(2)}` },
      { label: 'Medicare (1.45%)', value: `-$${medicare.toFixed(2)}` },
      { label: 'Pre-tax Deductions', value: `-$${annualDeductions.toFixed(2)}` },
      { label: 'Annual Net Pay', value: `$${annualNet.toFixed(2)}`, highlight: true },
      { label: 'Per Paycheck', value: `$${perPaycheck.toFixed(2)}`, highlight: true },
      { label: 'Effective Hourly Rate', value: `$${hourly.toFixed(2)}/hr` },
      { label: 'Effective Tax Rate', value: `${((totalTax / annualGross) * 100).toFixed(1)}%` },
    ],
    formula: 'Net Pay = Gross − Federal Tax − State Tax − FICA − Deductions',
  };
}

/** Down Payment Calculator */
export function calculateDownPayment(
  homePrice: number,
  downPaymentPct: number,
  savingsGoalMonths: number,
  currentSavings: number
): CalculationOutput {
  const price = Math.max(0, homePrice);
  const pct = Math.max(0, Math.min(100, downPaymentPct)) / 100;
  const months = Math.max(1, savingsGoalMonths);
  const current = Math.max(0, currentSavings);

  const downPayment = price * pct;
  const closingCosts = price * 0.03; // Estimate 3%
  const totalNeeded = downPayment + closingCosts;
  const remaining = Math.max(0, totalNeeded - current);
  const monthlySavings = remaining / months;
  const loanAmount = price - downPayment;
  const ltvRatio = price > 0 ? (loanAmount / price) * 100 : 0;
  const pmiRequired = ltvRatio > 80;

  return {
    primaryResult: {
      label: 'Down Payment Needed',
      value: `$${downPayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: `${(pct * 100).toFixed(0)}% of $${price.toLocaleString()}`,
    },
    details: [
      { label: 'Home Price', value: `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
      { label: `Down Payment (${(pct * 100).toFixed(0)}%)`, value: `$${downPayment.toFixed(2)}`, highlight: true },
      { label: 'Est. Closing Costs (3%)', value: `$${closingCosts.toFixed(2)}` },
      { label: 'Total Cash Needed', value: `$${totalNeeded.toFixed(2)}`, highlight: true },
      { label: 'Current Savings', value: `$${current.toFixed(2)}` },
      { label: 'Remaining to Save', value: `$${remaining.toFixed(2)}` },
      { label: `Monthly Savings Needed (${months} mo)`, value: `$${monthlySavings.toFixed(2)}`, highlight: true },
      { label: 'Loan Amount', value: `$${loanAmount.toFixed(2)}` },
      { label: 'Loan-to-Value (LTV)', value: `${ltvRatio.toFixed(1)}%` },
      { label: 'PMI Required?', value: pmiRequired ? 'Yes (LTV > 80%)' : 'No (LTV ≤ 80%)' },
    ],
    formula: 'Down Payment = Home Price × Down Payment %',
  };
}

/** Stock Return Calculator */
export function calculateStockReturn(
  initialInvestment: number,
  currentValue: number,
  dividendsReceived: number,
  holdingYears: number
): CalculationOutput {
  const init = Math.max(0.01, initialInvestment);
  const current = Math.max(0, currentValue);
  const divs = Math.max(0, dividendsReceived);
  const years = Math.max(0.01, holdingYears);

  const totalReturn = (current + divs) - init;
  const totalReturnPct = (totalReturn / init) * 100;
  const annualizedReturn = (Math.pow((current + divs) / init, 1 / years) - 1) * 100;
  const capitalGain = current - init;
  const capitalGainPct = (capitalGain / init) * 100;
  const dividendYield = (divs / init) * 100;

  return {
    primaryResult: {
      label: 'Total Return',
      value: `${totalReturnPct >= 0 ? '+' : ''}${totalReturnPct.toFixed(2)}%`,
      subtext: `$${totalReturn >= 0 ? '+' : ''}${totalReturn.toFixed(2)} over ${years} year${years !== 1 ? 's' : ''}`,
    },
    details: [
      { label: 'Initial Investment', value: `$${init.toFixed(2)}` },
      { label: 'Current Value', value: `$${current.toFixed(2)}` },
      { label: 'Capital Gain/Loss', value: `$${capitalGain >= 0 ? '+' : ''}${capitalGain.toFixed(2)} (${capitalGainPct >= 0 ? '+' : ''}${capitalGainPct.toFixed(1)}%)` },
      { label: 'Dividends Received', value: `$${divs.toFixed(2)}` },
      { label: 'Dividend Yield (on cost)', value: `${dividendYield.toFixed(2)}%` },
      { label: 'Total Return ($)', value: `$${totalReturn >= 0 ? '+' : ''}${totalReturn.toFixed(2)}`, highlight: true },
      { label: 'Total Return (%)', value: `${totalReturnPct >= 0 ? '+' : ''}${totalReturnPct.toFixed(2)}%`, highlight: true },
      { label: 'Annualized Return (CAGR)', value: `${annualizedReturn >= 0 ? '+' : ''}${annualizedReturn.toFixed(2)}%`, highlight: true },
    ],
    formula: 'Total Return = ((Current Value + Dividends − Initial) / Initial) × 100\nCAGR = ((Final / Initial)^(1/Years) − 1) × 100',
  };
}
