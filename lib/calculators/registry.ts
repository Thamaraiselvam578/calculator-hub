import { CalculatorDefinition } from './types';
import {
  calculateStandardLoan, calculateCompoundInterest, calculateSimpleInterest,
  calculateROI, calculateMargin, calculateDTI, calculateSalesTax,
  calculateCreditCardPayoff, calculateSalary, calculatePercentage,
  calculateAutoLease, calculateCD, calculatePresentValue, calculateFutureValue,
  calculateVAT, calculateTip, calculateCommission, calculateDiscount,
  calculateNetWorth, calculateBreakEven, calculateProfitMargin,
  calculatePaycheck, calculateDownPayment, calculateStockReturn,
} from '../formulas/finance';
import {
  calculateBMI, calculateBMR, calculateTDEE, calculateCaloriesBurned,
  calculateMacros, calculateBodyFat, calculateIdealWeight, calculateOneRepMax,
  calculateTargetHeartRate, calculateLBM, calculatePace, calculateBAC,
  calculateBSA, calculateProtein, calculateGFR,
  calculateWaterIntake, calculateDueDate, calculateSleep,
  calculateWaistToHip, calculateVO2Max,
} from '../formulas/health';
import {
  calculateStatistics, solveQuadratic, calculatePermComb, calculateZScore,
  calculateTriangle, calculateArea, calculateVolume, calculatePythagorean,
  calculateFraction, calculateGCFLCM, calculateExponent, calculateLog,
  calculateHalfLife, convertNumberBase, generateRandomNumbers, calculateSlope,
  toScientificNotation, calculateAverage, calculateRatio,
  calculateProportion, calculateModulo,
} from '../formulas/math';
import {
  convertUnit, calculateConcrete, calculateIPSubnet, calculateSquareFootage,
  calculateFuelCost, calculateOhmsLaw, calculateElectricityCost,
  calculateWindChill, calculateHeatIndex, generatePassword, encodeDecodeText,
  convertRomanNumeral, calculateBandwidth, calculateMolecularWeight,
  calculateBMRWrapper, calculateTipFull,
  calculateGPA, calculateGrade, calculateCookingConversion, calculateTimezone,
} from '../formulas/other';

// ─── helpers ────────────────────────────────────────────────────────────────
function numInput(name: string, label: string, def: number, min = 0, max?: number, step?: number, unit?: string, help?: string) {
  return { name, label, type: 'number' as const, defaultValue: def, min, max, step, unit, helpText: help };
}
function selInput(name: string, label: string, def: any, options: { label: string; value: any }[]) {
  return { name, label, type: 'select' as const, defaultValue: def, options };
}
function textInput(name: string, label: string, def: string, help?: string) {
  return { name, label, type: 'text' as const, defaultValue: def, helpText: help };
}
function def(
  id: string, title: string, cat: CalculatorDefinition['category'],
  desc: string, keywords: string[],
  inputs: CalculatorDefinition['inputs'],
  calculate: CalculatorDefinition['calculate'],
  purposeText: string,
  howToUseSteps: string[],
  useCases: string[],
  formulaText: string,
  faqs: CalculatorDefinition['faqs'],
  popular = false
): CalculatorDefinition {
  return {
    id, title, shortTitle: title.replace(/ Calculator$/, ''),
    category: cat, categoryTitle: `${cat.charAt(0).toUpperCase() + cat.slice(1)} Calculators`,
    path: `/${id}`, description: desc, keywords, popular,
    inputs, calculate, purposeText, howToUseSteps, useCases, formulaText, faqs,
  };
}

// ─── ACTIVITY SELECTOR OPTIONS ────────────────────────────────────────────────
const activityOptions = [
  { label: 'Sedentary (little or no exercise)', value: 1.2 },
  { label: 'Light Exercise (1-3 days/week)', value: 1.375 },
  { label: 'Moderate Exercise (3-5 days/week)', value: 1.55 },
  { label: 'Very Active (6-7 days/week)', value: 1.725 },
  { label: 'Extra Active (hard daily exercise)', value: 1.9 },
];
const genderOptions = [{ label: 'Male', value: 'male' }, { label: 'Female', value: 'female' }];

// ─── REGISTRY ─────────────────────────────────────────────────────────────────
const _RAW_CALCULATORS: CalculatorDefinition[] = [

  // ── FINANCIAL ──────────────────────────────────────────────────────────────

  def('mortgage-calculator', 'Mortgage Calculator', 'financial',
    'Estimate your monthly mortgage payment including principal, interest, taxes, insurance, and PMI. Generate a full amortization schedule.',
    ['mortgage calculator', 'home loan calculator', 'amortization schedule', 'monthly mortgage payment'],
    [
      numInput('price', 'Home Price ($)', 400000, 1000, undefined, 1000),
      numInput('down', 'Down Payment ($)', 80000, 0),
      numInput('rate', 'Annual Interest Rate (%)', 6.5, 0.01, 30, 0.01),
      selInput('years', 'Loan Term', 30, [{ label: '30 Years', value: 30 }, { label: '20 Years', value: 20 }, { label: '15 Years', value: 15 }, { label: '10 Years', value: 10 }]),
      numInput('tax', 'Annual Property Tax ($)', 3600, 0, undefined, 1, '$', 'Enter annual tax; divided by 12 for monthly'),
      numInput('insurance', 'Annual Home Insurance ($)', 1200, 0, undefined, 1, '$', 'Typical 0.5–1% of home value'),
    ],
    (inp) => {
      const principal = inp.price - inp.down;
      const result = calculateStandardLoan(principal, inp.rate, inp.years);
      const monthlyTax = (inp.tax || 0) / 12;
      const monthlyIns = (inp.insurance || 0) / 12;
      const totalMonthly = parseFloat(result.primaryResult.value.replace('$', '').replace(',', '')) + monthlyTax + monthlyIns;
      result.details = [
        { label: 'Principal & Interest', value: result.primaryResult.value },
        { label: 'Property Tax/mo', value: `$${monthlyTax.toFixed(2)}` },
        { label: 'Home Insurance/mo', value: `$${monthlyIns.toFixed(2)}` },
        { label: 'Total Monthly Payment', value: `$${totalMonthly.toFixed(2)}`, highlight: true },
        ...(result.details?.slice(1) || []),
      ];
      result.primaryResult.value = `$${totalMonthly.toFixed(2)}`;
      result.primaryResult.subtext = `P&I: ${result.details[0].value} + Tax/Ins: $${(monthlyTax + monthlyIns).toFixed(2)}`;
      return result;
    },
    'The Mortgage Calculator estimates your monthly payment for a home loan, including principal, interest, property taxes, and home insurance. It also generates a full amortization schedule showing how each payment is split between principal and interest.',
    [
      'Enter the home price and your down payment amount.',
      'Input the annual interest rate and choose a loan term (15, 20, or 30 years).',
      'Optionally add annual property tax and home insurance.',
      'Review the total monthly payment and the amortization schedule below.',
    ],
    ['First-time home buyers estimating affordability.', 'Comparing 15-year vs 30-year mortgage costs.', 'Refinancing analysis.', 'Real estate investment planning.'],
    'M = P × [r(1+r)ⁿ] / [(1+r)ⁿ − 1]  where P = principal, r = monthly rate, n = number of payments',
    [
      { question: 'What is PMI?', answer: 'Private Mortgage Insurance (PMI) is required when your down payment is less than 20% of the home price, typically costing 0.5–1.5% of the loan amount annually.' },
      { question: 'How is property tax included?', answer: 'Annual property tax is divided by 12 and added to your monthly payment. This amount is typically held in escrow by your lender.' },
      { question: 'Should I choose a 15 or 30-year mortgage?', answer: 'A 15-year mortgage has higher monthly payments but significantly lower total interest. A 30-year mortgage has lower payments but costs more in total interest over the life of the loan.' },
    ],
    true),

  def('loan-calculator', 'Loan Calculator', 'financial',
    'Calculate monthly loan payments, total interest, and generate full amortization schedules for personal, business, and installment loans.',
    ['loan calculator', 'personal loan calculator', 'monthly payment calculator', 'amortization'],
    [
      numInput('principal', 'Loan Amount ($)', 25000, 100),
      numInput('rate', 'Annual Interest Rate (%)', 7.5, 0.01, 30, 0.01),
      numInput('years', 'Loan Term (Years)', 5, 1, 30),
    ],
    (inp) => calculateStandardLoan(inp.principal, inp.rate, inp.years),
    'The Loan Calculator computes your periodic payment for any fixed-rate installment loan, whether personal, auto, student, or business. It shows total interest paid and a full month-by-month amortization schedule.',
    ['Enter the total loan amount.', 'Input the annual interest rate.', 'Choose the repayment period in years.', 'View monthly payment, total interest, and the amortization schedule.'],
    ['Planning personal loan payments.', 'Business equipment financing.', 'Comparing loan offers.'],
    'M = P × [r(1+r)ⁿ] / [(1+r)ⁿ − 1]',
    [{ question: 'What is an installment loan?', answer: 'A loan repaid in equal periodic payments over a set period.' }],
    true),

  def('auto-loan-calculator', 'Auto Loan Calculator', 'financial',
    'Calculate your monthly car payment, total auto loan cost, and interest. Supports trade-in value and sales tax.',
    ['auto loan calculator', 'car payment calculator', 'car loan calculator', 'vehicle financing'],
    [
      numInput('price', 'Vehicle Price ($)', 35000, 500),
      numInput('down', 'Down Payment ($)', 5000, 0),
      numInput('tradeIn', 'Trade-In Value ($)', 0, 0),
      numInput('tax', 'Sales Tax Rate (%)', 8.0, 0, 20, 0.1),
      numInput('rate', 'Annual Interest Rate (%)', 5.5, 0.01, 30, 0.01),
      selInput('years', 'Loan Term', 5, [{ label: '2 Years (24 mo)', value: 2 }, { label: '3 Years (36 mo)', value: 3 }, { label: '4 Years (48 mo)', value: 4 }, { label: '5 Years (60 mo)', value: 5 }, { label: '6 Years (72 mo)', value: 6 }, { label: '7 Years (84 mo)', value: 7 }]),
    ],
    (inp) => {
      const taxAmount = inp.price * (inp.tax / 100);
      const financed = inp.price + taxAmount - inp.down - inp.tradeIn;
      return calculateStandardLoan(Math.max(0, financed), inp.rate, inp.years);
    },
    'The Auto Loan Calculator factors in vehicle price, down payment, trade-in, and sales tax to calculate your actual monthly car payment and total financing cost.',
    ['Enter vehicle price and down payment.', 'Add trade-in value and local sales tax rate.', 'Choose your loan term.', 'View monthly payment and total cost.'],
    ['Shopping for new or used cars.', 'Comparing dealer financing vs bank loan.'],
    'Financed Amount = Vehicle Price + Tax − Down − Trade-In  |  M = P×r(1+r)ⁿ/[(1+r)ⁿ−1]',
    [{ question: 'What is a good auto loan rate?', answer: 'Rates vary by credit score and term. Strong credit (720+) typically qualifies for rates under 5%.' }],
    true),

  def('interest-calculator', 'Interest Calculator', 'financial',
    'Calculate simple and compound interest on savings or investments with flexible compounding frequency.',
    ['interest calculator', 'compound interest', 'simple interest', 'savings calculator'],
    [
      numInput('principal', 'Starting Amount ($)', 10000, 0),
      numInput('rate', 'Annual Interest Rate (%)', 5.0, 0, 100, 0.01),
      numInput('years', 'Time Period (Years)', 5, 1, 100),
      selInput('type', 'Interest Type', 'compound', [{ label: 'Compound Interest', value: 'compound' }, { label: 'Simple Interest', value: 'simple' }]),
      selInput('freq', 'Compounding Frequency', 12, [{ label: 'Annually', value: 1 }, { label: 'Semi-Annually', value: 2 }, { label: 'Quarterly', value: 4 }, { label: 'Monthly', value: 12 }, { label: 'Daily', value: 365 }]),
    ],
    (inp) => inp.type === 'simple'
      ? calculateSimpleInterest(inp.principal, inp.rate, inp.years)
      : calculateCompoundInterest(inp.principal, inp.rate, inp.years, 0, Number(inp.freq)),
    'The Interest Calculator shows how your money grows over time through simple or compound interest, helping you understand the power of interest compounding.',
    ['Enter your starting amount.', 'Input annual interest rate.', 'Choose interest type and compounding frequency.', 'View interest earned and final balance.'],
    ['Savings account growth projection.', 'CD maturity estimation.', 'Understanding compound interest.'],
    'Compound: A = P(1 + r/n)^(nt)  |  Simple: I = P×R×T',
    [{ question: 'Why is compound interest more powerful?', answer: 'Compound interest earns interest on previously earned interest, creating exponential growth over time.' }],
    true),

  def('payment-calculator', 'Payment Calculator', 'financial',
    'Determine fixed loan payments or calculate what you can borrow based on a desired monthly payment.',
    ['payment calculator', 'monthly payment', 'loan payment calculator'],
    [
      numInput('principal', 'Loan Amount ($)', 20000, 100),
      numInput('rate', 'Annual Interest Rate (%)', 6.0, 0.01, 30, 0.01),
      numInput('years', 'Loan Term (Years)', 4, 1, 30),
    ],
    (inp) => calculateStandardLoan(inp.principal, inp.rate, inp.years),
    'The Payment Calculator determines fixed periodic loan payments using standard amortization math.',
    ['Enter loan amount, rate, and term.', 'View your monthly payment and total cost.'],
    ['Budgeting for a new purchase.', 'Comparing loan offers.'],
    'M = P × [r(1+r)ⁿ] / [(1+r)ⁿ − 1]',
    [{ question: 'How do I lower my monthly payment?', answer: 'Extend the loan term, make a larger down payment, or negotiate a lower interest rate.' }]),

  def('retirement-calculator', 'Retirement Calculator', 'financial',
    'Project your retirement savings based on current balance, contributions, expected returns, and retirement age.',
    ['retirement calculator', '401k calculator', 'retirement savings', 'nest egg'],
    [
      numInput('currentAge', 'Current Age', 30, 18, 80),
      numInput('retireAge', 'Retirement Age', 65, 40, 90),
      numInput('currentSavings', 'Current Retirement Savings ($)', 50000, 0),
      numInput('annualContrib', 'Annual Contribution ($)', 6000, 0),
      numInput('employerMatch', 'Employer Match (%)', 50, 0, 100, 1, '%', 'E.g. 50% match on your contribution'),
      numInput('matchLimit', 'Employer Match Cap (% of salary)', 6, 0, 20, 0.5),
      numInput('salary', 'Annual Salary ($)', 75000, 0),
      numInput('rate', 'Expected Annual Return (%)', 7.0, 0, 20, 0.1),
      numInput('inflation', 'Inflation Rate (%)', 3.0, 0, 15, 0.1),
    ],
    (inp) => {
      const years = Math.max(0, inp.retireAge - inp.currentAge);
      const employerContrib = Math.min(inp.annualContrib * (inp.employerMatch / 100), inp.salary * (inp.matchLimit / 100));
      const totalAnnual = inp.annualContrib + employerContrib;
      return calculateCompoundInterest(inp.currentSavings, inp.rate, years, totalAnnual / 12);
    },
    'The Retirement Calculator projects how much your retirement savings will grow given your current savings, contributions, employer match, and expected market returns.',
    ['Enter your current age and planned retirement age.', 'Input current savings and annual contribution.', 'Add employer match details and expected return.', 'View projected retirement balance.'],
    ['401(k) and IRA planning.', 'Retirement readiness assessment.', 'Determining contribution amounts needed.'],
    'FV = PV(1+r)ⁿ + C × [(1+r)ⁿ − 1] / r  (monthly compounding)',
    [
      { question: 'How much should I save for retirement?', answer: 'A common rule of thumb is to save 10–15% of your pre-tax income annually. The exact amount depends on your retirement age, lifestyle expectations, and other income sources.' },
      { question: 'What is employer match?', answer: 'Many employers match a percentage of your 401(k) contributions, effectively giving you free money. Always contribute enough to get the full match.' },
    ],
    true),

  def('amortization-calculator', 'Amortization Calculator', 'financial',
    'Generate a complete loan amortization schedule showing each payment broken down into principal and interest.',
    ['amortization calculator', 'amortization schedule', 'loan schedule'],
    [
      numInput('principal', 'Loan Amount ($)', 200000, 100),
      numInput('rate', 'Annual Interest Rate (%)', 6.0, 0.01, 30, 0.01),
      numInput('years', 'Loan Term (Years)', 30, 1, 40),
      numInput('extra', 'Extra Monthly Payment ($)', 0, 0, undefined, 10),
    ],
    (inp) => calculateStandardLoan(inp.principal, inp.rate, inp.years, inp.extra),
    'The Amortization Calculator generates a full payment-by-payment schedule showing how each payment is split between reducing principal and paying interest.',
    ['Enter loan amount, interest rate, and term.', 'Optionally add extra monthly payments.', 'Scroll through the amortization table to see each payment breakdown.'],
    ['Visualizing long-term loan progress.', 'Calculating interest savings from extra payments.'],
    'Monthly Interest = Remaining Balance × (Annual Rate / 12)  |  Principal = Payment − Interest',
    [{ question: 'What happens when I make extra payments?', answer: 'Extra payments go entirely toward reducing principal, saving interest and shortening the loan term.' }]),

  def('investment-calculator', 'Investment Calculator', 'financial',
    'Project long-term investment growth with compound returns, regular contributions, and inflation adjustments.',
    ['investment calculator', 'investment growth', 'compound growth calculator', 'portfolio projection'],
    [
      numInput('principal', 'Initial Investment ($)', 10000, 0),
      numInput('monthly', 'Monthly Contribution ($)', 500, 0),
      numInput('rate', 'Expected Annual Return (%)', 8.0, 0, 30, 0.1),
      numInput('years', 'Investment Duration (Years)', 20, 1, 50),
      numInput('inflation', 'Inflation Rate (%)', 3.0, 0, 15, 0.1),
    ],
    (inp) => calculateCompoundInterest(inp.principal, inp.rate, inp.years, inp.monthly),
    'Project how your portfolio grows over time through the power of compound returns and regular contributions.',
    ['Enter initial investment and monthly additions.', 'Set expected annual return and time horizon.', 'View total growth and year-by-year breakdown.'],
    ['Stock market portfolio planning.', 'ETF investment projections.', 'Emergency fund growth.'],
    'A = P(1+r/n)^(nt) + PMT × [(1+r/n)^(nt) − 1] / (r/n)',
    [{ question: 'What return should I expect from stocks?', answer: 'Historically, the S&P 500 has returned about 7–10% annually (inflation-adjusted ~5–7%). Past performance does not guarantee future results.' }],
    true),

  def('currency-calculator', 'Currency Calculator', 'financial',
    'Convert amounts between major world currencies using an exchange rate you specify.',
    ['currency calculator', 'currency converter', 'exchange rate', 'forex converter'],
    [
      numInput('amount', 'Amount', 100, 0),
      numInput('rate', 'Exchange Rate (1 unit of base = ? target)', 0.92, 0.0001, undefined, 0.0001),
      textInput('from', 'From Currency', 'USD'),
      textInput('to', 'To Currency', 'EUR'),
    ],
    (inp) => {
      const result = inp.amount * inp.rate;
      return {
        primaryResult: { label: 'Converted Amount', value: `${result.toFixed(4)} ${inp.to}` },
        details: [
          { label: `Amount (${inp.from})`, value: inp.amount.toString() },
          { label: 'Exchange Rate', value: `1 ${inp.from} = ${inp.rate} ${inp.to}` },
          { label: `Result (${inp.to})`, value: result.toFixed(6), highlight: true },
          { label: 'Inverse Rate', value: `1 ${inp.to} = ${(1 / inp.rate).toFixed(6)} ${inp.from}` },
        ],
        formula: 'Result = Amount × Exchange Rate',
      };
    },
    'Convert amounts between currencies by entering the current exchange rate.',
    ['Enter the amount and exchange rate.', 'View the converted result and inverse rate.'],
    ['Travel budgeting.', 'International payments.', 'Forex trading reference.'],
    'Converted = Amount × Exchange Rate',
    [{ question: 'Where can I find live exchange rates?', answer: 'Check services like XE.com, Google Finance, or your bank for current rates. This calculator uses rates you input manually.' }]),

  def('inflation-calculator', 'Inflation Calculator', 'financial',
    'Calculate the effect of inflation on purchasing power and the future value of money.',
    ['inflation calculator', 'purchasing power calculator', 'CPI calculator', 'real value'],
    [
      numInput('amount', 'Starting Amount ($)', 1000, 1),
      numInput('rate', 'Inflation Rate (% per year)', 3.5, 0, 30, 0.1),
      numInput('years', 'Number of Years', 10, 1, 100),
    ],
    (inp) => {
      const futureValue = inp.amount * Math.pow(1 + inp.rate / 100, inp.years);
      const purchasingPower = inp.amount / Math.pow(1 + inp.rate / 100, inp.years);
      const tableHeaders = ['Year', 'Value (Nominal)', 'Purchasing Power'];
      const tableRows = Array.from({ length: Math.min(inp.years, 30) }, (_, i) => ({
        'Year': String(i + 1),
        'Value (Nominal)': `$${(inp.amount * Math.pow(1 + inp.rate / 100, i + 1)).toFixed(2)}`,
        'Purchasing Power': `$${(inp.amount / Math.pow(1 + inp.rate / 100, i + 1)).toFixed(2)}`,
      }));
      return {
        primaryResult: {
          label: 'Value After Inflation',
          value: `$${futureValue.toFixed(2)}`,
          subtext: `Real purchasing power: $${purchasingPower.toFixed(2)}`,
        },
        details: [
          { label: 'Starting Amount', value: `$${inp.amount.toLocaleString()}` },
          { label: 'Inflation Rate', value: `${inp.rate}%/year` },
          { label: 'Years', value: String(inp.years) },
          { label: 'Nominal Future Value', value: `$${futureValue.toFixed(2)}`, highlight: true },
          { label: 'Today\'s Purchasing Power', value: `$${purchasingPower.toFixed(2)}`, highlight: true },
          { label: 'Cumulative Inflation', value: `${((futureValue / inp.amount - 1) * 100).toFixed(2)}%` },
        ],
        tableHeaders, tableRows,
        formula: 'Future Value = PV × (1 + r)ⁿ  |  Purchasing Power = PV / (1 + r)ⁿ',
      };
    },
    'Understand how inflation erodes purchasing power and what today\'s money will be worth in the future.',
    ['Enter the current dollar amount.', 'Set the expected annual inflation rate.', 'Enter the number of years.', 'View the future nominal value and real purchasing power.'],
    ['Retirement planning.', 'Long-term budget forecasting.', 'Historical price comparisons.'],
    'Future Value = Present Value × (1 + Inflation Rate)ⁿ',
    [{ question: 'What is the average US inflation rate?', answer: 'The long-term average US inflation rate has been approximately 2–3% annually, though it can vary significantly year to year.' }]),

  def('compound-interest-calculator', 'Compound Interest Calculator', 'financial',
    'Calculate compound interest with flexible compounding frequency and optional regular contributions.',
    ['compound interest calculator', 'compound savings', 'interest compounding'],
    [
      numInput('principal', 'Initial Deposit ($)', 10000, 0),
      numInput('rate', 'Annual Interest Rate (%)', 7.0, 0, 30, 0.01),
      numInput('years', 'Time Period (Years)', 10, 1, 50),
      numInput('monthly', 'Monthly Addition ($)', 200, 0),
      selInput('freq', 'Compounding Frequency', 12, [{ label: 'Annually (1×)', value: 1 }, { label: 'Semi-Annually (2×)', value: 2 }, { label: 'Quarterly (4×)', value: 4 }, { label: 'Monthly (12×)', value: 12 }, { label: 'Daily (365×)', value: 365 }]),
    ],
    (inp) => calculateCompoundInterest(inp.principal, inp.rate, inp.years, inp.monthly, Number(inp.freq)),
    'See exactly how compound interest accelerates the growth of your savings through reinvesting earned interest.',
    ['Enter starting deposit and monthly additions.', 'Set interest rate and compounding frequency.', 'View total interest earned and year-by-year growth table.'],
    ['Savings account projection.', 'Roth IRA planning.', 'Education savings funds.'],
    'A = P(1 + r/n)^(nt) + C × [(1+r/n)^(nt) − 1] / (r/n)',
    [{ question: 'Does compounding frequency matter?', answer: 'Yes. Daily compounding earns slightly more than monthly, which earns more than annual compounding. The difference grows with larger balances and higher rates.' }],
    true),

  def('salary-calculator', 'Salary Calculator', 'financial',
    'Convert hourly wage to annual salary and break down pay into hourly, daily, weekly, monthly, and annual equivalents.',
    ['salary calculator', 'hourly to annual', 'wage converter', 'pay calculator'],
    [
      numInput('amount', 'Pay Amount ($)', 25, 0.01),
      selInput('period', 'Pay Period', 'hourly', [{ label: 'Hourly', value: 'hourly' }, { label: 'Daily', value: 'daily' }, { label: 'Weekly', value: 'weekly' }, { label: 'Bi-Weekly', value: 'biweekly' }, { label: 'Monthly', value: 'monthly' }, { label: 'Annual', value: 'annual' }]),
      numInput('hoursPerWeek', 'Hours Per Week', 40, 1, 168),
    ],
    (inp) => calculateSalary(inp.amount, inp.period, inp.hoursPerWeek),
    'Convert any pay period to all equivalent pay periods. Quickly compare job offers with different payment structures.',
    ['Enter your pay amount.', 'Select your pay period.', 'View equivalent hourly, weekly, monthly, and annual amounts.'],
    ['Comparing job offers.', 'Negotiating salary.', 'Budgeting and financial planning.'],
    'Annual = Hourly × Hours/Week × 52  |  Monthly = Annual / 12',
    [{ question: 'How many working hours are in a year?', answer: 'A standard full-time work year is approximately 2,080 hours (40 hours/week × 52 weeks).' }],
    true),

  def('income-tax-calculator', 'Income Tax Calculator', 'financial',
    'Estimate your US federal income tax liability based on taxable income and filing status.',
    ['income tax calculator', 'federal tax calculator', 'tax liability', '2024 tax brackets'],
    [
      numInput('income', 'Annual Gross Income ($)', 75000, 0),
      selInput('filing', 'Filing Status', 'single', [{ label: 'Single', value: 'single' }, { label: 'Married Filing Jointly', value: 'joint' }, { label: 'Married Filing Separately', value: 'separate' }, { label: 'Head of Household', value: 'hoh' }]),
      numInput('deductions', 'Additional Deductions ($)', 0, 0, undefined, 100, '$', 'Standard deduction is applied automatically'),
    ],
    (inp) => {
      const stdDed: Record<string, number> = { single: 14600, joint: 29200, separate: 14600, hoh: 21900 };
      const ded = (stdDed[inp.filing] || 14600) + (inp.deductions || 0);
      const taxable = Math.max(0, inp.income - ded);
      // 2024 brackets (single)
      const brackets: [number, number, number][] = inp.filing === 'joint'
        ? [[23200, 0, 0.10], [94300, 23200, 0.12], [201050, 94300, 0.22], [383900, 201050, 0.24], [487450, 383900, 0.32], [731200, 487450, 0.35], [Infinity, 731200, 0.37]]
        : [[11600, 0, 0.10], [47150, 11600, 0.12], [100525, 47150, 0.22], [191950, 100525, 0.24], [243725, 191950, 0.32], [609350, 243725, 0.35], [Infinity, 609350, 0.37]];
      let tax = 0;
      for (const [top, bottom, rate] of brackets) {
        if (taxable <= bottom) break;
        tax += (Math.min(taxable, top) - bottom) * rate;
      }
      const effectiveRate = taxable > 0 ? (tax / taxable) * 100 : 0;
      const takeHome = inp.income - tax;
      return {
        primaryResult: { label: 'Estimated Tax', value: `$${tax.toFixed(2)}`, subtext: `Effective rate: ${effectiveRate.toFixed(2)}%` },
        details: [
          { label: 'Gross Income', value: `$${inp.income.toLocaleString()}` },
          { label: 'Standard Deduction', value: `$${ded.toLocaleString()}` },
          { label: 'Taxable Income', value: `$${taxable.toLocaleString()}` },
          { label: 'Federal Income Tax', value: `$${tax.toFixed(2)}`, highlight: true },
          { label: 'Effective Tax Rate', value: `${effectiveRate.toFixed(2)}%` },
          { label: 'Estimated Take-Home', value: `$${takeHome.toFixed(2)}` },
        ],
        formula: 'Progressive tax brackets: 10%, 12%, 22%, 24%, 32%, 35%, 37% (2024)',
        disclaimer: 'Estimate only. Does not include state taxes, FICA, AMT, or tax credits. Consult a tax professional.',
      };
    },
    'Estimate your US federal income tax using the current tax brackets and standard deduction.',
    ['Enter gross annual income.', 'Select your filing status.', 'View estimated federal tax, effective rate, and take-home pay.'],
    ['Tax season planning.', 'W-4 withholding adjustments.', 'Evaluating raises and promotions.'],
    '2024 Federal Brackets: 10%–37% progressive marginal rates on taxable income',
    [{ question: 'What is the standard deduction?', answer: 'For 2024: $14,600 (single), $29,200 (married filing jointly), $21,900 (head of household).' }]),

  def('sales-tax-calculator', 'Sales Tax Calculator', 'financial',
    'Calculate the exact sales tax amount and final price for any purchase, or work backward to find the pre-tax price.',
    ['sales tax calculator', 'tax calculator', 'price with tax'],
    [
      numInput('price', 'Price ($)', 150, 0),
      numInput('taxRate', 'Sales Tax Rate (%)', 8.25, 0, 20, 0.01),
      selInput('mode', 'Mode', 'add', [{ label: 'Add tax to price', value: 'add' }, { label: 'Extract tax from total', value: 'extract' }]),
    ],
    (inp) => calculateSalesTax(inp.price, inp.taxRate, inp.mode),
    'Quickly calculate total price with tax added, or determine the pre-tax price from a tax-inclusive total.',
    ['Enter the price and tax rate.', 'Choose whether to add tax or extract it from a total.', 'View the tax amount and final price.'],
    ['Shopping price checks.', 'E-commerce tax calculation.', 'Business invoicing.'],
    'With tax: Total = Price × (1 + Rate)  |  Extract: Net = Total / (1 + Rate)',
    [{ question: 'What is the average US sales tax rate?', answer: 'The average combined state and local sales tax rate in the US is approximately 7–8%, though it varies widely by state and locality.' }]),

  def('roi-calculator', 'ROI Calculator', 'financial',
    'Calculate Return on Investment (ROI) percentage to evaluate the profitability of investments and business projects.',
    ['roi calculator', 'return on investment', 'investment return', 'profit calculator'],
    [
      numInput('cost', 'Initial Investment ($)', 10000, 0.01),
      numInput('finalValue', 'Final Value / Revenue ($)', 14500, 0),
    ],
    (inp) => calculateROI(inp.cost, inp.finalValue),
    'Measure investment efficiency by calculating the percentage gain or loss relative to the initial cost.',
    ['Enter the initial investment cost.', 'Enter the final value or total revenue.', 'View ROI percentage and net profit/loss.'],
    ['Evaluating business investments.', 'Real estate profitability.', 'Marketing campaign analysis.'],
    'ROI = [(Final Value − Cost) / Cost] × 100%',
    [{ question: 'What is a good ROI?', answer: 'A good ROI depends on the context. Stock markets historically return 7–10% annually. Real estate often yields 8–12%. Higher ROI generally means higher risk.' }]),

  def('credit-card-calculator', 'Credit Card Calculator', 'financial',
    'Calculate how long it will take to pay off a credit card balance and how much interest you will pay.',
    ['credit card calculator', 'credit card payoff', 'credit card interest'],
    [
      numInput('balance', 'Current Balance ($)', 5000, 1),
      numInput('apr', 'Annual Interest Rate / APR (%)', 19.99, 0.1, 50, 0.01),
      numInput('payment', 'Monthly Payment ($)', 200, 1),
    ],
    (inp) => calculateCreditCardPayoff(inp.balance, inp.apr, inp.payment),
    'Calculate your exact credit card payoff timeline and total interest cost based on your balance and monthly payment.',
    ['Enter current balance and APR.', 'Enter your planned monthly payment.', 'View payoff timeline and total interest paid.'],
    ['Credit card debt elimination planning.', 'Comparing payment strategies.', 'Debt snowball/avalanche planning.'],
    'n = −log(1 − r×B/P) / log(1+r)',
    [{ question: 'What is the minimum payment trap?', answer: 'Paying only the minimum means most of your payment goes to interest. A $5,000 balance at 20% APR with $100/month payments takes over 8 years to pay off.' }]),

  def('debt-payoff-calculator', 'Debt Payoff Calculator', 'financial',
    'Calculate how quickly you can pay off a single debt with extra payments and see your total savings.',
    ['debt payoff calculator', 'debt elimination', 'pay off debt'],
    [
      numInput('balance', 'Current Balance ($)', 15000, 1),
      numInput('rate', 'Annual Interest Rate (%)', 8.0, 0, 30, 0.01),
      numInput('minPayment', 'Minimum Monthly Payment ($)', 300, 1),
      numInput('extraPayment', 'Extra Monthly Payment ($)', 100, 0),
    ],
    (inp) => {
      const minResult = calculateCreditCardPayoff(inp.balance, inp.rate, inp.minPayment);
      const extraResult = calculateCreditCardPayoff(inp.balance, inp.rate, inp.minPayment + inp.extraPayment);
      return extraResult;
    },
    'See how extra monthly debt payments dramatically reduce your payoff time and total interest.',
    ['Enter balance, interest rate, and minimum payment.', 'Add any extra monthly payment.', 'View accelerated payoff timeline and interest savings.'],
    ['Personal loan payoff planning.', 'Student loan early payoff.', 'Debt freedom goals.'],
    'Time to payoff = −log(1 − r×B/P) / log(1+r)',
    [{ question: 'How much can extra payments save?', answer: 'Even $50–100 extra per month on a large debt can save thousands in interest and years of payments.' }]),

  def('compound-interest-calculator', 'Compound Interest Calculator', 'financial',
    'Calculate compound interest growth with monthly contributions and flexible compounding frequency.',
    ['compound interest', 'savings growth', 'investment compound'],
    [
      numInput('principal', 'Initial Deposit ($)', 5000, 0),
      numInput('rate', 'Annual Interest Rate (%)', 6.0, 0, 30, 0.01),
      numInput('years', 'Term (Years)', 10, 1, 50),
      numInput('monthly', 'Monthly Contribution ($)', 100, 0),
    ],
    (inp) => calculateCompoundInterest(inp.principal, inp.rate, inp.years, inp.monthly),
    'Calculate how savings grow with compound interest and regular contributions.',
    ['Enter initial deposit and monthly additions.', 'Set annual rate and term.', 'View total interest earned.'],
    ['Savings goals.', 'Education funds.'],
    'A = P(1 + r/n)^(nt)',
    [{ question: 'How is compound interest different from simple?', answer: 'Compound interest earns returns on previous returns; simple interest only earns on the principal.' }]),

  def('simple-interest-calculator', 'Simple Interest Calculator', 'financial',
    'Calculate simple interest on a principal amount over a specified time period.',
    ['simple interest calculator', 'interest formula', 'flat rate interest'],
    [
      numInput('principal', 'Principal Amount ($)', 5000, 0),
      numInput('rate', 'Annual Interest Rate (%)', 4.5, 0, 30, 0.01),
      numInput('years', 'Time Period (Years)', 3, 1, 50),
    ],
    (inp) => calculateSimpleInterest(inp.principal, inp.rate, inp.years),
    'Simple interest is calculated only on the original principal, not on accumulated interest.',
    ['Enter principal, rate, and time.', 'View total interest and final amount.'],
    ['Short-term loans.', 'Bond interest calculations.'],
    'I = P × R × T  |  A = P + I',
    [{ question: 'When is simple interest used?', answer: 'Simple interest is used for short-term personal loans, bonds, and some auto loans.' }]),

  def('savings-calculator', 'Savings Calculator', 'financial',
    'Calculate how much your savings will grow with regular contributions and compound interest.',
    ['savings calculator', 'savings goal', 'savings growth'],
    [
      numInput('current', 'Current Savings ($)', 5000, 0),
      numInput('monthly', 'Monthly Contribution ($)', 300, 0),
      numInput('rate', 'Annual Interest Rate (%)', 4.5, 0, 20, 0.01),
      numInput('years', 'Savings Period (Years)', 10, 1, 50),
    ],
    (inp) => calculateCompoundInterest(inp.current, inp.rate, inp.years, inp.monthly),
    'Project your savings account growth over time with regular contributions.',
    ['Enter current savings and monthly contribution.', 'Set interest rate and time period.', 'View future savings balance.'],
    ['Emergency fund planning.', 'Down payment saving.', 'Holiday or vacation fund.'],
    'FV = PV(1+r/n)^(nt) + PMT × [(1+r/n)^(nt) − 1]/(r/n)',
    [{ question: 'How much should I save each month?', answer: 'Financial experts recommend saving at least 20% of your income (50/30/20 rule).' }]),

  def('tip-calculator', 'Tip Calculator', 'financial',
    'Calculate tip amount, total bill, and per-person split for restaurant and service tips.',
    ['tip calculator', 'gratuity calculator', 'split bill calculator'],
    [
      numInput('bill', 'Bill Amount ($)', 85.50, 0.01),
      selInput('tipPct', 'Tip Percentage', 18, [{ label: '10%', value: 10 }, { label: '15%', value: 15 }, { label: '18%', value: 18 }, { label: '20%', value: 20 }, { label: '25%', value: 25 }, { label: 'Custom', value: 0 }]),
      numInput('customTip', 'Custom Tip (%)', 0, 0, 100, 1),
      numInput('people', 'Number of People', 2, 1, 50),
    ],
    (inp) => {
      const tipPct = Number(inp.tipPct) > 0 ? Number(inp.tipPct) : inp.customTip;
      return calculateTipFull(inp.bill, tipPct, inp.people, false);
    },
    'Calculate tip amount and split the total bill evenly among multiple people.',
    ['Enter the bill amount.', 'Select tip percentage or enter a custom amount.', 'Choose the number of people splitting.', 'View per-person amount including tip.'],
    ['Restaurant dining.', 'Food delivery tipping.', 'Group bill splitting.'],
    'Tip = Bill × Tip%  |  Per Person = (Bill + Tip) / People',
    [{ question: 'What is a standard tip?', answer: '15% is considered the minimum, 18-20% is standard for good service, 25% for exceptional service.' }]),

  def('vat-calculator', 'VAT Calculator', 'financial',
    'Calculate Value Added Tax (VAT) amount and final price, or extract VAT from a VAT-inclusive price.',
    ['vat calculator', 'value added tax', 'gst calculator', 'tax calculator'],
    [
      numInput('amount', 'Amount ($)', 100, 0),
      numInput('vatRate', 'VAT / GST Rate (%)', 20, 0, 50, 0.1),
      selInput('mode', 'Mode', 'exclusive', [{ label: 'Add VAT to price (exclusive)', value: 'exclusive' }, { label: 'Extract VAT from total (inclusive)', value: 'inclusive' }]),
    ],
    (inp) => calculateVAT(inp.amount, inp.vatRate, inp.mode),
    'Calculate VAT/GST tax amount and final price, or find the pre-tax amount from a VAT-inclusive total.',
    ['Enter the price and VAT rate.', 'Choose whether VAT is being added or extracted.', 'View net, VAT amount, and gross totals.'],
    ['Business invoicing.', 'International purchases.', 'E-commerce pricing.'],
    'Exclusive: Gross = Net × (1 + VAT Rate)  |  Inclusive: Net = Gross / (1 + VAT Rate)',
    [{ question: 'What is the UK VAT rate?', answer: 'The standard UK VAT rate is 20%. Reduced rate is 5%. Zero rate applies to certain goods like food and children\'s clothing.' }]),

  def('commission-calculator', 'Commission Calculator', 'financial',
    'Calculate commission earnings based on sales amount and commission rate, with optional base salary.',
    ['commission calculator', 'sales commission', 'realtor commission'],
    [
      numInput('sales', 'Total Sales Amount ($)', 50000, 0),
      numInput('rate', 'Commission Rate (%)', 5.0, 0, 50, 0.1),
      numInput('base', 'Base Salary ($)', 0, 0),
    ],
    (inp) => calculateCommission(inp.sales, inp.rate, inp.base),
    'Calculate your commission earnings from sales and total income including base salary.',
    ['Enter your total sales figure.', 'Enter your commission rate.', 'Add base salary if applicable.', 'View commission earned and total income.'],
    ['Real estate agent earnings.', 'Sales representative pay.', 'Freelance project fees.'],
    'Commission = Sales × Rate  |  Total = Base Salary + Commission',
    [{ question: 'What is a typical realtor commission?', answer: 'Traditionally 5-6% of the sale price split between buyer\'s and seller\'s agents, though rates are now more negotiable.' }]),

  def('discount-calculator', 'Discount Calculator', 'financial',
    'Calculate the discounted price after a percent-off discount, and add optional sales tax.',
    ['discount calculator', 'percent off calculator', 'sale price calculator'],
    [
      numInput('price', 'Original Price ($)', 200, 0.01),
      numInput('discount', 'Discount (%)', 25, 0, 100, 1),
      numInput('tax', 'Sales Tax (%)', 0, 0, 20, 0.1),
    ],
    (inp) => calculateDiscount(inp.price, inp.discount, inp.tax),
    'Find the final price after applying a percentage discount and optional sales tax.',
    ['Enter original price and discount percentage.', 'Optionally add sales tax rate.', 'View discounted price and total savings.'],
    ['Shopping sales and clearance.', 'Coupon and promo code evaluation.', 'Business pricing strategy.'],
    'Discounted Price = Original × (1 − Discount%)  |  Final = Discounted × (1 + Tax%)',
    [{ question: 'How do I calculate percentage off in my head?', answer: 'For 25% off: multiply by 0.75. For 20% off: multiply by 0.80. For 10% off: simply move the decimal point.' }]),

  def('present-value-calculator', 'Present Value Calculator', 'financial',
    'Calculate the present value of a future sum of money given a discount rate.',
    ['present value calculator', 'pv calculator', 'time value of money', 'discount factor'],
    [
      numInput('futureValue', 'Future Value ($)', 10000, 0),
      numInput('rate', 'Discount / Interest Rate (% per period)', 5.0, 0, 50, 0.01),
      numInput('periods', 'Number of Periods', 5, 1, 100),
    ],
    (inp) => calculatePresentValue(inp.futureValue, inp.rate, inp.periods),
    'Determine what a future cash flow is worth in today\'s dollars using the time value of money principle.',
    ['Enter the future dollar amount.', 'Set the discount rate per period.', 'Enter the number of periods.', 'View present value and total discount.'],
    ['Investment valuation.', 'Bond pricing.', 'Business cash flow analysis.'],
    'PV = FV / (1 + r)ⁿ',
    [{ question: 'What is the time value of money?', answer: 'Money received today is worth more than the same amount in the future because it can be invested to earn returns.' }]),

  def('future-value-calculator', 'Future Value Calculator', 'financial',
    'Project the future value of a present investment given a compound growth rate.',
    ['future value calculator', 'fv calculator', 'investment future value'],
    [
      numInput('presentValue', 'Present Value ($)', 5000, 0),
      numInput('rate', 'Annual Interest / Growth Rate (% per period)', 7.0, 0, 50, 0.01),
      numInput('periods', 'Number of Periods', 10, 1, 100),
    ],
    (inp) => calculateFutureValue(inp.presentValue, inp.rate, inp.periods),
    'Calculate what a current investment will grow to in the future.',
    ['Enter the current value.', 'Set the growth rate and number of periods.', 'View the future value.'],
    ['Investment growth planning.', 'Business project valuation.', 'Education savings projection.'],
    'FV = PV × (1 + r)ⁿ',
    [{ question: 'What does "per period" mean?', answer: 'A period is one unit of time in your calculation — could be a month, quarter, or year depending on how you set up the rate.' }]),

  def('auto-lease-calculator', 'Auto Lease Calculator', 'financial',
    'Calculate your monthly auto lease payment based on vehicle capitalized cost, residual value, and money factor.',
    ['auto lease calculator', 'car lease calculator', 'lease payment calculator'],
    [
      numInput('vehiclePrice', 'Vehicle MSRP / Agreed Price ($)', 35000, 1000),
      numInput('residualPct', 'Residual Value (% of MSRP)', 55, 10, 90, 1, '%'),
      numInput('moneyFactor', 'Money Factor', 0.00125, 0.0001, 0.01, 0.00001, '', 'Money Factor × 2400 ≈ APR'),
      numInput('leaseTerm', 'Lease Term (Months)', 36, 12, 72),
      numInput('downPayment', 'Down Payment ($)', 2000, 0),
      numInput('salesTax', 'Sales Tax Rate (%)', 8.0, 0, 20, 0.1),
    ],
    (inp) => calculateAutoLease(inp.vehiclePrice, inp.residualPct, inp.moneyFactor, inp.leaseTerm, inp.downPayment, inp.salesTax),
    'Calculate your auto lease monthly payment using the standard dealer lease formula.',
    ['Enter the vehicle price and agreed cap cost.', 'Input residual value percentage and money factor.', 'View monthly lease payment and total lease cost.'],
    ['Comparing lease vs buy decisions.', 'Evaluating dealer lease offers.'],
    'Payment = (Cap Cost − Residual)/Term + (Cap Cost + Residual) × Money Factor',
    [{ question: 'What is a money factor?', answer: 'Money factor is the lease equivalent of interest rate. Multiply by 2400 to approximate the APR.' }]),

  def('cd-calculator', 'CD Calculator', 'financial',
    'Calculate the maturity value and interest earned on a Certificate of Deposit (CD).',
    ['cd calculator', 'certificate of deposit', 'cd interest calculator'],
    [
      numInput('principal', 'Deposit Amount ($)', 10000, 100),
      numInput('rate', 'Annual Percentage Yield (%)', 4.5, 0.01, 20, 0.01),
      numInput('termMonths', 'Term (Months)', 12, 1, 120),
      selInput('freq', 'Compounding Frequency', 12, [{ label: 'Monthly', value: 12 }, { label: 'Quarterly', value: 4 }, { label: 'Semi-Annually', value: 2 }, { label: 'Annually', value: 1 }, { label: 'Daily', value: 365 }]),
    ],
    (inp) => calculateCD(inp.principal, inp.rate, inp.termMonths, Number(inp.freq)),
    'Project your CD earnings at maturity and compare APY across different compounding schedules.',
    ['Enter the deposit amount and APY rate.', 'Set the CD term and compounding frequency.', 'View maturity value and interest earned.'],
    ['FDIC-insured savings planning.', 'CD laddering strategy.', 'Comparing savings account vs CD returns.'],
    'A = P(1 + r/n)^(n×t)  where t = term in years',
    [{ question: 'Are CDs worth it?', answer: 'CDs typically offer higher rates than savings accounts and are FDIC insured up to $250,000. The trade-off is the money is locked in for the term.' }]),

  def('house-affordability-calculator', 'House Affordability Calculator', 'financial',
    'Determine how much home you can afford based on income, debt, and down payment.',
    ['house affordability calculator', 'home affordability', 'how much house can I afford'],
    [
      numInput('income', 'Annual Household Income ($)', 90000, 10000),
      numInput('monthlyDebt', 'Monthly Debt Payments ($)', 400, 0),
      numInput('downPayment', 'Available Down Payment ($)', 50000, 0),
      numInput('rate', 'Estimated Mortgage Rate (%)', 6.5, 1, 20, 0.1),
      numInput('propTaxRate', 'Property Tax Rate (% of home value)', 1.2, 0, 5, 0.1),
      numInput('insuranceAnnual', 'Annual Home Insurance ($)', 1500, 0),
    ],
    (inp) => {
      const monthlyIncome = inp.income / 12;
      const maxHousingPayment = monthlyIncome * 0.28;
      const availableForPI = maxHousingPayment - inp.monthlyDebt * 0 - (inp.propTaxRate / 100 / 12 * 300000) - inp.insuranceAnnual / 12;
      const r = inp.rate / 100 / 12;
      const n = 360;
      const maxLoan = availableForPI * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)));
      const maxHome = maxLoan + inp.downPayment;
      const dtiLimit = monthlyIncome * 0.36 - inp.monthlyDebt;
      const maxByDTI = dtiLimit * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n))) + inp.downPayment;
      const affordable = Math.min(maxHome, maxByDTI);
      return {
        primaryResult: { label: 'Maximum Home Price', value: `$${Math.max(0, affordable).toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
        details: [
          { label: 'Annual Income', value: `$${inp.income.toLocaleString()}` },
          { label: 'Monthly Income', value: `$${monthlyIncome.toFixed(2)}` },
          { label: 'Max Housing (28% rule)', value: `$${maxHousingPayment.toFixed(2)}/mo` },
          { label: 'Max Home (28% rule)', value: `$${Math.max(0, maxHome).toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
          { label: 'Max Home (36% DTI rule)', value: `$${Math.max(0, maxByDTI).toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
          { label: 'Recommended Max Price', value: `$${Math.max(0, affordable).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, highlight: true },
        ],
        formula: '28% Rule: Housing ≤ 28% of gross income  |  36% DTI Rule: All debt ≤ 36% of income',
        disclaimer: 'Lender decisions depend on credit score, employment history, and other factors not captured here.',
      };
    },
    'Use the 28/36 housing affordability rules to estimate the maximum home price you can responsibly afford.',
    ['Enter household income and monthly debt.', 'Input down payment and mortgage rate.', 'View recommended maximum home price.'],
    ['Pre-qualification preparation.', 'Setting a home buying budget.'],
    'Max Housing Payment = Gross Monthly Income × 28%',
    [{ question: 'What is the 28/36 rule?', answer: 'Housing costs should not exceed 28% of gross monthly income, and total debt should not exceed 36% of gross monthly income.' }]),

  def('rent-calculator', 'Rent Calculator', 'financial',
    'Calculate how much rent you can afford based on your income using the 30% rule and other guidelines.',
    ['rent calculator', 'how much rent can I afford', 'rent affordability'],
    [
      numInput('income', 'Monthly Gross Income ($)', 5000, 100),
      selInput('rule', 'Affordability Rule', 30, [{ label: '30% of gross income (standard)', value: 30 }, { label: '30% of net income', value: 30 }, { label: '25% of net income (conservative)', value: 25 }]),
    ],
    (inp) => {
      const maxRent30 = inp.income * 0.30;
      const maxRent25 = inp.income * 0.25;
      const maxRent20 = inp.income * 0.20;
      return {
        primaryResult: { label: 'Recommended Max Rent', value: `$${maxRent30.toFixed(2)}/month` },
        details: [
          { label: 'Monthly Gross Income', value: `$${inp.income.toFixed(2)}` },
          { label: '30% Rule (standard)', value: `$${maxRent30.toFixed(2)}/mo`, highlight: true },
          { label: '25% Rule (moderate)', value: `$${maxRent25.toFixed(2)}/mo` },
          { label: '20% Rule (conservative)', value: `$${maxRent20.toFixed(2)}/mo` },
          { label: 'Annual Rent Budget', value: `$${(maxRent30 * 12).toFixed(2)}/yr` },
        ],
        formula: 'Affordable Rent = Monthly Income × 0.30',
        disclaimer: 'Actual affordability depends on all expenses, not just rent. High cost-of-living areas may require higher ratios.',
      };
    },
    'Find out how much rent fits your budget using standard affordability guidelines.',
    ['Enter your gross monthly income.', 'View maximum rent under 20%, 25%, and 30% rules.'],
    ['Apartment hunting.', 'Budgeting for a move.', 'Cost of living comparisons.'],
    'Affordable Rent = Monthly Gross Income × Affordability Ratio',
    [{ question: 'Is the 30% rule still applicable?', answer: 'In high cost-of-living cities, many renters spend 35-50% of income on rent. The 30% rule is a guideline, not a strict requirement.' }]),

  def('debt-to-income-calculator', 'Debt-to-Income Ratio Calculator', 'financial',
    'Calculate your debt-to-income (DTI) ratio to assess mortgage and loan eligibility.',
    ['dti calculator', 'debt to income ratio', 'mortgage qualification'],
    [
      numInput('monthlyDebt', 'Total Monthly Debt Payments ($)', 1500, 0),
      numInput('grossIncome', 'Gross Monthly Income ($)', 6000, 100),
    ],
    (inp) => calculateDTI(inp.monthlyDebt, inp.grossIncome),
    'Your DTI ratio is a critical metric lenders use to evaluate your ability to manage monthly payments.',
    ['Enter your total monthly debt payments.', 'Enter your gross monthly income.', 'View your DTI ratio and lender interpretation.'],
    ['Mortgage pre-approval preparation.', 'Loan eligibility check.', 'Financial health assessment.'],
    'DTI = (Total Monthly Debt / Gross Monthly Income) × 100%',
    [{ question: 'What DTI ratio qualifies for a mortgage?', answer: 'Most lenders prefer a front-end DTI under 28% and back-end DTI under 36-43%. FHA loans may allow up to 50%.' }]),

  // ── FITNESS ────────────────────────────────────────────────────────────────

  def('bmi-calculator', 'BMI Calculator', 'fitness',
    'Calculate your Body Mass Index (BMI) and determine your weight category using standard WHO criteria.',
    ['bmi calculator', 'body mass index', 'weight category', 'healthy weight'],
    [
      selInput('system', 'Unit System', 'metric', [{ label: 'Metric (kg, cm)', value: 'metric' }, { label: 'Imperial (lbs, ft/in)', value: 'imperial' }]),
      numInput('weightKg', 'Weight (kg)', 70, 20, 300, 0.1),
      numInput('heightCm', 'Height (cm)', 175, 100, 250, 0.1),
    ],
    (inp) => calculateBMI(inp.weightKg, inp.heightCm),
    'The BMI Calculator uses WHO standard categories to assess whether your body weight is healthy relative to your height.',
    ['Select metric or imperial units.', 'Enter your height and weight.', 'View your BMI number and weight category.', 'Check the healthy weight range for your height.'],
    ['General fitness self-assessment.', 'Medical screening baseline.', 'Weight management goal-setting.'],
    'BMI = Weight (kg) / Height (m)²',
    [
      { question: 'What are the BMI categories?', answer: 'Underweight: < 18.5 | Normal: 18.5–24.9 | Overweight: 25–29.9 | Obese Class I: 30–34.9 | Obese Class II: 35–39.9 | Severely Obese: ≥ 40' },
      { question: 'Is BMI accurate for everyone?', answer: 'BMI can misclassify athletes (too high due to muscle mass), the elderly (too low due to muscle loss), and certain ethnicities. Always combine with other health metrics.' },
    ],
    true),

  def('calorie-calculator', 'Calorie Calculator', 'fitness',
    'Calculate your daily calorie needs (TDEE) based on age, gender, height, weight, and activity level.',
    ['calorie calculator', 'tdee calculator', 'daily calorie intake', 'calorie needs'],
    [
      numInput('age', 'Age', 30, 15, 80),
      selInput('gender', 'Gender', 'male', genderOptions),
      numInput('heightCm', 'Height (cm)', 175, 100, 250),
      numInput('weightKg', 'Weight (kg)', 70, 30, 300, 0.1),
      selInput('activity', 'Activity Level', 1.55, activityOptions),
    ],
    (inp) => calculateTDEE(inp.age, inp.gender, inp.heightCm, inp.weightKg, Number(inp.activity)),
    'Determine your Total Daily Energy Expenditure (TDEE) — the number of calories you burn each day — to support weight goals.',
    ['Enter age, gender, height, and weight.', 'Select your activity level.', 'View TDEE and calorie targets for weight loss, maintenance, or gain.'],
    ['Setting calorie targets for dieting.', 'Bulking phase nutrition planning.', 'Athlete performance nutrition.'],
    'TDEE = BMR × Activity Multiplier  |  BMR (Mifflin-St Jeor): Men: 10W + 6.25H − 5A + 5',
    [{ question: 'How many calories should I eat to lose weight?', answer: 'A deficit of 500 calories/day below TDEE typically results in about 1 lb/week of weight loss.' }],
    true),

  def('bmi-calculator', 'BMI Calculator', 'fitness',
    'Calculate Body Mass Index and healthy weight range.',
    ['bmi', 'body mass index', 'weight check'],
    [
      numInput('weightKg', 'Weight (kg)', 70, 1),
      numInput('heightCm', 'Height (cm)', 175, 50),
    ],
    (inp) => calculateBMI(inp.weightKg, inp.heightCm),
    'BMI provides a quick weight status indicator.',
    ['Enter weight and height.', 'View BMI and category.'],
    ['Health screening.'],
    'BMI = kg / m²',
    [{ question: 'What is normal BMI?', answer: '18.5–24.9 is considered normal.' }]),

  def('body-fat-calculator', 'Body Fat Calculator', 'fitness',
    'Estimate your body fat percentage using the U.S. Navy circumference method.',
    ['body fat calculator', 'body fat percentage', 'navy body fat method'],
    [
      selInput('gender', 'Gender', 'male', genderOptions),
      numInput('heightCm', 'Height (cm)', 178, 100, 250),
      numInput('neckCm', 'Neck Circumference (cm)', 38, 20, 80),
      numInput('waistCm', 'Waist Circumference (cm)', 85, 40, 200, 0.5),
      numInput('hipCm', 'Hip Circumference (cm — women only)', 95, 0, 200, 0.5, 'cm', 'Required for females only'),
    ],
    (inp) => calculateBodyFat(inp.gender, inp.heightCm, inp.neckCm, inp.waistCm, inp.hipCm),
    'The Body Fat Calculator uses the U.S. Navy tape measure method to estimate body fat percentage without specialized equipment.',
    ['Select gender.', 'Measure and enter neck, waist (and hip for women) circumferences.', 'View estimated body fat percentage and category.'],
    ['Fitness goal tracking.', 'Military fitness assessment.', 'Body composition monitoring.'],
    'Men: BF% = 86.010×log₁₀(waist−neck) − 70.041×log₁₀(height) + 36.76',
    [{ question: 'What body fat % is healthy?', answer: 'Men: 10–20% healthy. Women: 18–28% healthy. Athletes are lower; essential fat is 2–5% for men and 10–13% for women.' }]),

  def('bmr-calculator', 'BMR Calculator', 'fitness',
    'Calculate your Basal Metabolic Rate (BMR) — the calories your body burns at complete rest.',
    ['bmr calculator', 'basal metabolic rate', 'resting metabolic rate'],
    [
      numInput('age', 'Age', 30, 15, 80),
      selInput('gender', 'Gender', 'male', genderOptions),
      numInput('heightCm', 'Height (cm)', 175, 100, 250),
      numInput('weightKg', 'Weight (kg)', 70, 30, 300, 0.1),
    ],
    (inp) => calculateBMR(inp.age, inp.gender, inp.heightCm, inp.weightKg),
    'BMR is the minimum energy your body needs to sustain vital functions at complete rest.',
    ['Enter your age, gender, height, and weight.', 'View BMR from multiple equations.', 'See estimated TDEE at different activity levels.'],
    ['Understanding caloric baseline.', 'Calculating nutrition needs.', 'Medical baseline assessment.'],
    'Mifflin-St Jeor: Men = 10W + 6.25H − 5A + 5  |  Women = 10W + 6.25H − 5A − 161',
    [{ question: 'What is the difference between BMR and TDEE?', answer: 'BMR is calories burned at rest. TDEE (Total Daily Energy Expenditure) multiplies BMR by an activity factor to account for movement and exercise.' }]),

  def('ideal-weight-calculator', 'Ideal Weight Calculator', 'fitness',
    'Estimate your ideal body weight using multiple clinical formulas including Devine, Robinson, and Miller.',
    ['ideal weight calculator', 'healthy weight calculator', 'ideal body weight'],
    [
      numInput('heightCm', 'Height (cm)', 175, 100, 250),
      selInput('gender', 'Gender', 'male', genderOptions),
    ],
    (inp) => calculateIdealWeight(inp.heightCm, inp.gender),
    'Calculate your ideal body weight using four commonly used clinical formulas and the BMI-based healthy range.',
    ['Enter your height and gender.', 'View ideal weight from multiple formulas.', 'See your healthy BMI weight range.'],
    ['Weight loss goal-setting.', 'Athletic performance targets.', 'Clinical nutrition assessment.'],
    'Devine: Male = 50 + 2.3 × (Height_inches − 60)  |  Female = 45.5 + 2.3 × (Height_inches − 60)',
    [{ question: 'Which ideal weight formula is most accurate?', answer: 'No single formula is universally accurate. The Devine formula is most commonly used in clinical settings, while the BMI-based range accounts for varying body compositions.' }]),

  def('macro-calculator', 'Macro Calculator', 'fitness',
    'Calculate daily macronutrient targets (protein, carbohydrates, fat) based on calorie intake and fitness goal.',
    ['macro calculator', 'macronutrient calculator', 'protein carbs fat calculator'],
    [
      numInput('calories', 'Daily Calorie Target', 2000, 1000, 5000),
      selInput('goal', 'Fitness Goal', 'maintain', [{ label: 'Maintain Weight (30/40/30)', value: 'maintain' }, { label: 'Weight Loss / Cut (40/30/30)', value: 'cut' }, { label: 'Muscle Gain / Bulk (25/50/25)', value: 'bulk' }]),
    ],
    (inp) => calculateMacros(inp.calories, inp.goal),
    'Distribute your daily calorie target into specific grams of protein, carbohydrates, and fat based on your fitness goal.',
    ['Enter your daily calorie target.', 'Select your fitness goal (maintain, cut, or bulk).', 'View gram targets for each macronutrient.'],
    ['Bodybuilding and physique training.', 'Weight loss diet planning.', 'Athletic performance nutrition.'],
    'Protein & Carbs = 4 Cal/g  |  Fat = 9 Cal/g  |  Protein% + Carbs% + Fat% = 100%',
    [{ question: 'How much protein do I need to build muscle?', answer: 'Research suggests 1.6–2.2g of protein per kg of body weight for muscle growth. Start at 2g/kg and adjust based on results.' }],
    true),

  def('one-rep-max-calculator', 'One Rep Max Calculator', 'fitness',
    'Estimate your 1 rep max (1RM) for any exercise from a sub-maximal set using multiple validated formulas.',
    ['one rep max calculator', '1rm calculator', 'max weight calculator'],
    [
      numInput('weight', 'Weight Lifted (lbs)', 225, 1, 2000),
      numInput('reps', 'Reps Completed', 5, 1, 30),
    ],
    (inp) => calculateOneRepMax(inp.weight, inp.reps),
    'Calculate your estimated 1 rep max using the Epley, Brzycki, Lombardi, and O\'Conner formulas.',
    ['Enter the weight used in a working set.', 'Enter the number of repetitions completed.', 'View 1RM estimates and a percentage-based strength table.'],
    ['Powerlifting competition preparation.', 'Progressive overload planning.', 'Strength level assessment.'],
    'Epley: 1RM = w × (1 + r/30)  |  Brzycki: 1RM = w × 36/(37−r)',
    [{ question: 'How accurate is a calculated 1RM?', answer: 'Calculated 1RM is most accurate when using 3-10 rep sets. Very high rep sets (>15) give less accurate predictions.' }]),

  def('pace-calculator', 'Pace Calculator', 'fitness',
    'Calculate your running pace, finish time, or distance from any two known values.',
    ['pace calculator', 'running pace calculator', 'run calculator', 'min per km'],
    [
      selInput('solveFor', 'Solve For', 'pace', [{ label: 'Pace (time per km/mile)', value: 'pace' }, { label: 'Finish Time', value: 'time' }, { label: 'Distance', value: 'distance' }]),
      numInput('distanceKm', 'Distance (km)', 10, 0.01, 1000, 0.1),
      numInput('timeHr', 'Time — Hours', 0, 0, 24),
      numInput('timeMin', 'Time — Minutes', 52, 0, 59),
      numInput('timeSec', 'Time — Seconds', 0, 0, 59),
      numInput('paceMin', 'Pace — Min/km', 5, 0, 30),
      numInput('paceSec', 'Pace — Sec/km', 12, 0, 59),
    ],
    (inp) => {
      const totalSec = inp.timeHr * 3600 + inp.timeMin * 60 + inp.timeSec;
      const paceSec = inp.paceMin * 60 + inp.paceSec;
      return calculatePace(inp.solveFor, inp.distanceKm, totalSec, paceSec);
    },
    'Use for running, cycling, swimming, or any endurance sport to calculate pace, finish time, or distance.',
    ['Select what you want to calculate.', 'Enter the two known values.', 'View result with speed conversion.'],
    ['Race preparation.', 'Training plan pacing.', 'Finish time prediction.'],
    'Pace = Time / Distance  |  Speed = Distance / Time',
    [{ question: 'What is a good 5K pace for a beginner?', answer: 'A typical beginner 5K pace is 7–9 minutes per km (11–14 min/mile). Elite runners complete 5K in under 4 min/km.' }]),

  def('target-heart-rate-calculator', 'Target Heart Rate Calculator', 'fitness',
    'Calculate your target heart rate zones for different exercise intensities using the Karvonen method.',
    ['target heart rate calculator', 'heart rate zone calculator', 'exercise heart rate'],
    [
      numInput('age', 'Age', 30, 15, 90),
      numInput('restingHR', 'Resting Heart Rate (bpm)', 65, 30, 100),
      numInput('intensity', 'Target Intensity (%)', 70, 50, 100),
    ],
    (inp) => calculateTargetHeartRate(inp.age, inp.restingHR, inp.intensity),
    'Find your optimal target heart rate for cardio training using the Karvonen (Heart Rate Reserve) method.',
    ['Enter your age and resting heart rate.', 'Set your target exercise intensity.', 'View target heart rate and all 5 training zones.'],
    ['Cardio training optimization.', 'Fat burning zone determination.', 'VO2 max training.'],
    'Target HR = Resting HR + (Max HR − Resting HR) × Intensity  |  Max HR ≈ 220 − Age',
    [{ question: 'What is the fat burning zone?', answer: 'Typically Zone 2: 60-70% of max HR. At this intensity, a higher proportion of energy comes from fat, though total calorie burn is lower than higher intensity zones.' }]),

  def('lean-body-mass-calculator', 'Lean Body Mass Calculator', 'fitness',
    'Calculate your lean body mass (muscle, bone, and organs) from total weight and body fat percentage.',
    ['lean body mass calculator', 'lbm calculator', 'fat free mass'],
    [
      numInput('weightKg', 'Total Body Weight (kg)', 80, 20, 300, 0.1),
      numInput('bodyFatPct', 'Body Fat Percentage (%)', 20, 1, 60, 0.1),
    ],
    (inp) => calculateLBM(inp.weightKg, inp.bodyFatPct),
    'Calculate lean body mass to track muscle-building progress and set strength training targets.',
    ['Enter total body weight.', 'Enter body fat percentage (use Body Fat Calculator if needed).', 'View lean body mass in kg and lbs.'],
    ['Muscle gain tracking.', 'Protein intake calculation baseline.', 'Athletic performance monitoring.'],
    'LBM = Total Weight × (1 − Body Fat%)',
    [{ question: 'Why does lean body mass matter?', answer: 'LBM helps set accurate protein targets (1.6-2.2g per kg LBM for muscle growth) and tracks actual muscle/strength progress independent of fat loss or gain.' }]),

  def('protein-calculator', 'Protein Calculator', 'fitness',
    'Calculate your daily protein intake target based on body weight, activity level, and fitness goal.',
    ['protein calculator', 'daily protein intake', 'protein requirement'],
    [
      numInput('weightKg', 'Body Weight (kg)', 70, 20, 300, 0.1),
      selInput('activity', 'Activity Level', 'moderate', [{ label: 'Sedentary', value: 'sedentary' }, { label: 'Moderately Active', value: 'moderate' }, { label: 'Very Active', value: 'active' }, { label: 'Athlete', value: 'athlete' }]),
      selInput('goal', 'Fitness Goal', 'maintain', [{ label: 'Maintain Weight', value: 'maintain' }, { label: 'Weight Loss', value: 'loss' }, { label: 'Muscle Gain', value: 'gain' }]),
    ],
    (inp) => calculateProtein(inp.weightKg, inp.activity, inp.goal),
    'Get a personalized daily protein recommendation based on your weight, activity, and goals.',
    ['Enter body weight.', 'Select activity level and goal.', 'View daily protein target in grams.'],
    ['Gym and bodybuilding nutrition.', 'Weight loss with muscle preservation.', 'Sports nutrition planning.'],
    'Protein (g) = Weight (kg) × Multiplier (g/kg)  |  Sedentary: 0.8g/kg  |  Athlete: 2.0g/kg',
    [{ question: 'When should I eat protein?', answer: 'Spread protein intake throughout the day. Research supports 20-40g per meal for optimal muscle protein synthesis, with emphasis on post-workout consumption.' }]),

  def('bac-calculator', 'BAC Calculator', 'fitness',
    'Estimate Blood Alcohol Content (BAC) based on drinks consumed, weight, gender, and time elapsed.',
    ['bac calculator', 'blood alcohol content', 'drink alcohol calculator'],
    [
      numInput('drinks', 'Number of Drinks', 3, 0, 30),
      numInput('drinkOz', 'Drink Volume (fl oz each)', 12, 1, 32),
      numInput('abv', 'Alcohol by Volume (%)', 5.0, 0, 95, 0.1),
      numInput('weightLbs', 'Body Weight (lbs)', 160, 80, 400),
      selInput('gender', 'Gender', 'male', genderOptions),
      numInput('hours', 'Hours Since Drinking Started', 1, 0, 24, 0.5),
    ],
    (inp) => calculateBAC(inp.drinks, inp.drinkOz, inp.abv, inp.weightLbs, inp.gender, inp.hours),
    'Estimate your blood alcohol level using the Widmark formula, accounting for gender, weight, and metabolism.',
    ['Enter number of drinks, volume, and alcohol percentage.', 'Input body weight and gender.', 'Enter hours since you started drinking.', 'View estimated BAC and effects.'],
    ['Understanding alcohol effects.', 'Estimating sobriety time.', 'Responsible drinking awareness.'],
    'BAC = (Alcohol grams / (Weight g × r)) × 100  |  r = 0.68 (male), 0.55 (female)',
    [
      { question: 'How fast does BAC drop?', answer: 'BAC decreases approximately 0.015% per hour on average, regardless of gender, age, or food intake. Coffee, water, and exercise do not speed up this process.' },
      { question: 'Is this calculator accurate?', answer: 'BAC calculators provide estimates only. Individual metabolism, food intake, medications, and other factors significantly affect actual BAC.' },
    ]),

  def('bsa-calculator', 'Body Surface Area Calculator', 'fitness',
    'Calculate Body Surface Area (BSA) using multiple standard equations for clinical and research purposes.',
    ['body surface area calculator', 'bsa calculator', 'clinical bsa'],
    [
      numInput('heightCm', 'Height (cm)', 175, 50, 250),
      numInput('weightKg', 'Weight (kg)', 70, 10, 300, 0.1),
    ],
    (inp) => calculateBSA(inp.heightCm, inp.weightKg),
    'Calculate BSA using the Du Bois, Mosteller, and Haycock formulas used in clinical dosing and research.',
    ['Enter height and weight.', 'View BSA from multiple equations.'],
    ['Chemotherapy dosing.', 'Pediatric medication calculations.', 'Burn care assessment.'],
    "Du Bois: BSA = 0.007184 × H^0.725 × W^0.425",
    [{ question: 'Why is BSA important?', answer: 'BSA is used to calculate chemotherapy drug doses, kidney function estimates, and cardiac output indices, where scaling by surface area is more accurate than body weight alone.' }]),

  // ── MATH ──────────────────────────────────────────────────────────────────

  def('percentage-calculator', 'Percentage Calculator', 'math',
    'Calculate percentages, percent change, percent off, and "what percent of" problems with step-by-step solutions.',
    ['percentage calculator', 'percent calculator', 'percent of', 'percent change'],
    [
      selInput('mode', 'Calculation Mode', 'whatIsXofY', [
        { label: 'What is X% of Y?', value: 'whatIsXofY' },
        { label: 'X is what % of Y?', value: 'xIsWhatPercentOfY' },
        { label: 'Percentage increase/decrease from A to B', value: 'percentChange' },
        { label: 'Percent off (discount)', value: 'percentOff' },
      ]),
      numInput('a', 'Value A (X / Old Value / Discount %)', 15, undefined, undefined, 0.001),
      numInput('b', 'Value B (Y / New Value / Original Price)', 200, undefined, undefined, 0.001),
    ],
    (inp) => calculatePercentage(inp.mode, inp.a, inp.b),
    'The Percentage Calculator handles four common percentage problem types with clear formulas and step-by-step breakdowns.',
    ['Select the calculation type.', 'Enter the two values.', 'View the result with the formula used.'],
    ['Shopping discounts.', 'Grade calculations.', 'Statistical analysis.', 'Price comparisons.'],
    'X% of Y = (X/100) × Y  |  A of B% = (A/B) × 100  |  Change% = (New−Old)/|Old| × 100',
    [{ question: 'How do I calculate a percentage increase?', answer: 'Percentage Increase = ((New Value − Old Value) / |Old Value|) × 100. Example: from $80 to $100 = (20/80)×100 = 25% increase.' }],
    true),

  def('fraction-calculator', 'Fraction Calculator', 'math',
    'Add, subtract, multiply, and divide fractions and mixed numbers with step-by-step solutions.',
    ['fraction calculator', 'fraction math', 'add fractions', 'simplify fractions'],
    [
      numInput('n1', 'Numerator 1', 1, undefined, undefined, 1),
      numInput('d1', 'Denominator 1', 2, 1, undefined, 1),
      selInput('op', 'Operation', '+', [{ label: 'Add (+)', value: '+' }, { label: 'Subtract (−)', value: '-' }, { label: 'Multiply (×)', value: '×' }, { label: 'Divide (÷)', value: '÷' }]),
      numInput('n2', 'Numerator 2', 1, undefined, undefined, 1),
      numInput('d2', 'Denominator 2', 3, 1, undefined, 1),
    ],
    (inp) => calculateFraction(inp.n1, inp.d1, inp.n2, inp.d2, inp.op),
    'Perform arithmetic on fractions and mixed numbers with automatic simplification and decimal conversion.',
    ['Enter numerators and denominators for both fractions.', 'Select the operation.', 'View the simplified result as a fraction, mixed number, and decimal.'],
    ['Homework and school math.', 'Recipe scaling.', 'Measurement conversion.'],
    '(a/b) + (c/d) = (ad + bc)/bd  |  (a/b) × (c/d) = ac/bd  |  (a/b) ÷ (c/d) = ad/bc',
    [{ question: 'How do you add fractions with different denominators?', answer: 'Find the least common denominator (LCD), convert each fraction to have the LCD, then add the numerators.' }]),

  def('statistics-calculator', 'Statistics Calculator', 'math',
    'Calculate mean, median, mode, range, variance, and standard deviation for any dataset.',
    ['statistics calculator', 'mean median mode', 'standard deviation calculator', 'variance calculator'],
    [
      textInput('numbers', 'Dataset (numbers separated by commas or spaces)', '23, 45, 12, 67, 34, 89, 45, 12, 78, 56', 'Enter numbers separated by commas or spaces'),
    ],
    (inp) => calculateStatistics(inp.numbers || ''),
    'Analyze any dataset to compute all key descriptive statistics including central tendency and dispersion measures.',
    ['Enter your numbers separated by commas or spaces.', 'View complete descriptive statistics including mean, median, mode, range, variance, and standard deviation.'],
    ['School statistics homework.', 'Scientific data analysis.', 'Business data summarization.'],
    'Mean = Σx/n  |  s = √[Σ(x−x̄)²/(n−1)]  |  σ = √[Σ(x−x̄)²/n]',
    [
      { question: 'When should I use sample vs population standard deviation?', answer: 'Use sample std dev (divides by n−1) when your dataset is a sample from a larger population. Use population std dev (divides by n) when you have data for the entire population.' },
      { question: 'What does standard deviation tell me?', answer: 'Standard deviation measures how spread out values are around the mean. A small SD means data is clustered close to the mean; a large SD indicates wide spread.' },
    ],
    true),

  def('standard-deviation-calculator', 'Standard Deviation Calculator', 'math',
    'Calculate population and sample standard deviation, variance, and detailed step-by-step calculations.',
    ['standard deviation calculator', 'variance calculator', 'statistical dispersion'],
    [
      textInput('numbers', 'Dataset (comma-separated)', '5, 10, 15, 20, 25', 'Enter numbers separated by commas'),
    ],
    (inp) => calculateStatistics(inp.numbers || ''),
    'Compute standard deviation and variance with the complete step-by-step deviation calculation shown.',
    ['Enter your dataset.', 'View population and sample standard deviation.', 'See the full deviation table.'],
    ['Quality control.', 'Financial risk analysis.', 'Scientific research.'],
    's = √[Σ(xᵢ − x̄)² / (n − 1)]  |  σ = √[Σ(xᵢ − x̄)² / n]',
    [{ question: 'What is standard deviation used for?', answer: 'SD measures data spread and variability. In finance, SD measures investment risk. In quality control, it measures process consistency.' }]),

  def('random-number-generator', 'Random Number Generator', 'math',
    'Generate one or more random numbers within a custom range, with or without duplicates.',
    ['random number generator', 'random number', 'dice roller'],
    [
      numInput('min', 'Minimum Value', 1, undefined, undefined, 1),
      numInput('max', 'Maximum Value', 100, undefined, undefined, 1),
      numInput('count', 'How Many Numbers', 1, 1, 500),
      selInput('dupes', 'Allow Duplicates', 'true', [{ label: 'Yes — allow duplicates', value: 'true' }, { label: 'No — unique numbers only', value: 'false' }]),
    ],
    (inp) => generateRandomNumbers(inp.min, inp.max, inp.count, inp.dupes === 'true'),
    'Generate random integer or decimal numbers within any range for games, lotteries, simulations, or experiments.',
    ['Set minimum and maximum values.', 'Enter how many numbers to generate.', 'Choose whether to allow duplicates.', 'Click Calculate to generate.'],
    ['Lottery number picking.', 'Random sampling.', 'Game and contest randomization.', 'Statistical simulation.'],
    'Uses JavaScript Math.random() — suitable for general use, not cryptographic security',
    [{ question: 'Is this truly random?', answer: 'JavaScript\'s Math.random() is pseudorandom — sufficient for games and simulations but not for cryptographic or security applications.' }]),

  def('triangle-calculator', 'Triangle Calculator', 'math',
    'Calculate missing sides, angles, area, and perimeter of any triangle using the Law of Sines and Law of Cosines.',
    ['triangle calculator', 'triangle area', 'law of sines', 'law of cosines'],
    [
      numInput('sideA', 'Side a', 5, 0),
      numInput('sideB', 'Side b', 7, 0),
      numInput('sideC', 'Side c', 9, 0),
      numInput('angleA', 'Angle A (°)', 0, 0, 180),
      numInput('angleB', 'Angle B (°)', 0, 0, 180),
      numInput('angleC', 'Angle C (°)', 0, 0, 180),
    ],
    (inp) => calculateTriangle(inp.sideA, inp.sideB, inp.sideC, inp.angleA, inp.angleB, inp.angleC),
    'Solve any triangle by entering any combination of sides and angles. Supports SSS, SAS, ASA, AAS, and right triangles.',
    ['Enter any known sides and angles (at least 3 values required).', 'View all missing sides, angles, area, and perimeter.'],
    ['Geometry homework.', 'Engineering and surveying.', 'Architecture and construction.'],
    'Heron\'s formula: A = √[s(s−a)(s−b)(s−c)]  |  Law of Sines: a/sin(A) = b/sin(B) = c/sin(C)',
    [{ question: 'How many values do I need to solve a triangle?', answer: 'You need at least 3 values, with at least one being a side length. Providing only angles (AAA) gives infinitely many triangles.' }]),

  def('area-calculator', 'Area Calculator', 'math',
    'Calculate the area and perimeter of common 2D shapes including rectangle, circle, triangle, trapezoid, and more.',
    ['area calculator', 'shape area', 'geometry area calculator'],
    [
      selInput('shape', 'Shape', 'rectangle', [
        { label: 'Rectangle', value: 'rectangle' },
        { label: 'Square', value: 'square' },
        { label: 'Circle', value: 'circle' },
        { label: 'Triangle (base × height)', value: 'triangle' },
        { label: 'Trapezoid', value: 'trapezoid' },
        { label: 'Parallelogram', value: 'parallelogram' },
        { label: 'Ellipse', value: 'ellipse' },
      ]),
      numInput('dim1', 'Dimension 1 (length / side / radius / base / semi-major axis a)', 10, 0),
      numInput('dim2', 'Dimension 2 (width / height / semi-minor axis b)', 6, 0),
      numInput('dim3', 'Dimension 3 (for trapezoid: second base)', 0, 0),
    ],
    (inp) => calculateArea(inp.shape, inp.dim1, inp.dim2, inp.dim3),
    'Quickly compute area and perimeter for any of 7 common 2D geometric shapes with the appropriate formula.',
    ['Select the shape.', 'Enter the required dimensions.', 'View area, perimeter, and the formula used.'],
    ['Flooring and tiling projects.', 'Land area calculation.', 'Geometry class homework.'],
    'Rectangle: A = l×w  |  Circle: A = πr²  |  Triangle: A = ½bh',
    [{ question: 'How do I find the area of an irregular shape?', answer: 'Break the irregular shape into simple shapes (rectangles, triangles, etc.), calculate each area separately, then add them together.' }]),

  def('volume-calculator', 'Volume Calculator', 'math',
    'Calculate the volume and surface area of common 3D shapes including cube, cylinder, sphere, cone, and more.',
    ['volume calculator', '3d shape volume', 'geometry volume calculator'],
    [
      selInput('shape', 'Shape', 'cylinder', [
        { label: 'Cube', value: 'cube' },
        { label: 'Cuboid (Box)', value: 'cuboid' },
        { label: 'Sphere', value: 'sphere' },
        { label: 'Cylinder', value: 'cylinder' },
        { label: 'Cone', value: 'cone' },
        { label: 'Rectangular Pyramid', value: 'pyramid' },
        { label: 'Ellipsoid', value: 'ellipsoid' },
      ]),
      numInput('dim1', 'Dimension 1 (side / radius / length a)', 5, 0),
      numInput('dim2', 'Dimension 2 (height / width b)', 10, 0),
      numInput('dim3', 'Dimension 3 (depth c)', 0, 0),
    ],
    (inp) => calculateVolume(inp.shape, inp.dim1, inp.dim2, inp.dim3),
    'Compute volume and surface area for 7 common 3D geometric shapes with the relevant formula.',
    ['Select the 3D shape.', 'Enter the required dimensions.', 'View volume and surface area.'],
    ['Architecture and construction.', 'Packaging and shipping.', 'Physics and chemistry calculations.'],
    'Cylinder: V = πr²h  |  Sphere: V = (4/3)πr³  |  Cone: V = (1/3)πr²h',
    [{ question: 'What is the volume of a sphere?', answer: 'V = (4/3)πr³. For a sphere with radius 5, V = (4/3) × π × 125 ≈ 523.6 cubic units.' }]),

  def('quadratic-formula-calculator', 'Quadratic Formula Calculator', 'math',
    'Solve quadratic equations ax² + bx + c = 0 for real and complex roots using the quadratic formula.',
    ['quadratic formula calculator', 'quadratic equation solver', 'discriminant calculator'],
    [
      numInput('a', 'Coefficient a', 1, undefined, undefined, 0.001),
      numInput('b', 'Coefficient b', -5, undefined, undefined, 0.001),
      numInput('c', 'Coefficient c', 6, undefined, undefined, 0.001),
    ],
    (inp) => solveQuadratic(inp.a, inp.b, inp.c),
    'Find the roots of any quadratic equation and compute the discriminant and vertex coordinates.',
    ['Enter coefficients a, b, and c.', 'View roots (real or complex), discriminant, and vertex.'],
    ['Algebra and precalculus homework.', 'Physics projectile problems.', 'Engineering root-finding.'],
    'x = [−b ± √(b² − 4ac)] / (2a)  |  Discriminant Δ = b² − 4ac',
    [
      { question: 'What does the discriminant tell you?', answer: 'Δ > 0: two distinct real roots. Δ = 0: one repeated real root. Δ < 0: two complex conjugate roots (no real solutions).' },
      { question: 'What is the vertex of a parabola?', answer: 'The vertex is the turning point: x = −b/(2a), y = c − b²/(4a).' },
    ]),

  def('pythagorean-theorem-calculator', 'Pythagorean Theorem Calculator', 'math',
    'Calculate the missing side of a right triangle using the Pythagorean theorem (a² + b² = c²).',
    ['pythagorean theorem calculator', 'right triangle calculator', 'hypotenuse calculator'],
    [
      numInput('a', 'Side a (leg — enter 0 if unknown)', 3, 0),
      numInput('b', 'Side b (leg — enter 0 if unknown)', 4, 0),
      numInput('c', 'Side c (hypotenuse — enter 0 if unknown)', 0, 0),
    ],
    (inp) => calculatePythagorean(inp.a, inp.b, inp.c),
    'Find the unknown side of any right triangle. Leave the unknown side as 0.',
    ['Enter any two known side lengths.', 'Leave the unknown side as 0.', 'View all three sides, angles, area, and perimeter.'],
    ['Construction and carpentry (e.g., stair or roof calculations).', 'Navigation and mapping.', 'Basic trigonometry.'],
    'a² + b² = c²  →  c = √(a² + b²)  |  a = √(c² − b²)',
    [{ question: 'What is the 3-4-5 right triangle?', answer: 'The 3-4-5 triangle is a Pythagorean triple where 3² + 4² = 5². Carpenters use it to verify right angles.' }]),

  def('gcf-calculator', 'GCF / LCM Calculator', 'math',
    'Calculate the Greatest Common Factor (GCF) and Least Common Multiple (LCM) of two integers.',
    ['gcf calculator', 'gcd calculator', 'lcm calculator', 'greatest common factor'],
    [
      numInput('a', 'First Number', 48, 1),
      numInput('b', 'Second Number', 18, 1),
    ],
    (inp) => calculateGCFLCM(inp.a, inp.b),
    'Find the GCF (greatest common divisor) and LCM for two integers using prime factorization.',
    ['Enter two positive integers.', 'View GCF, LCM, and the prime factorizations.'],
    ['Simplifying fractions.', 'Scheduling and cycle problems.', 'Number theory.'],
    'GCF = product of common prime factors  |  LCM = (a × b) / GCF',
    [{ question: 'When is GCF useful?', answer: 'GCF is used to simplify fractions to lowest terms. LCM is used to find a common denominator when adding fractions.' }]),

  def('exponent-calculator', 'Exponent Calculator', 'math',
    'Calculate any base raised to any exponent, including negative exponents and fractional powers.',
    ['exponent calculator', 'power calculator', 'base exponent', 'raise to power'],
    [
      numInput('base', 'Base', 2, undefined, undefined, 0.001),
      numInput('exp', 'Exponent', 10, undefined, undefined, 0.001),
    ],
    (inp) => calculateExponent(inp.base, inp.exp),
    'Compute any base to any power with logarithm relationships shown.',
    ['Enter base and exponent.', 'View the result with logarithm values.'],
    ['Scientific calculations.', 'Exponential growth/decay.', 'Computer science (powers of 2).'],
    'bⁿ = b × b × ... × b (n times)  |  b⁰ = 1  |  b⁻ⁿ = 1/bⁿ',
    [{ question: 'What is a negative exponent?', answer: 'b⁻ⁿ = 1/bⁿ. For example, 2⁻³ = 1/2³ = 1/8 = 0.125.' }]),

  def('z-score-calculator', 'Z-Score Calculator', 'math',
    'Calculate the Z-score (standard score) and corresponding P-value for a given data point.',
    ['z-score calculator', 'standard score', 'p-value calculator', 'normal distribution'],
    [
      numInput('value', 'Observed Value (x)', 75, undefined, undefined, 0.001),
      numInput('mean', 'Population Mean (μ)', 70, undefined, undefined, 0.001),
      numInput('stdDev', 'Standard Deviation (σ)', 5, 0.001, undefined, 0.001),
    ],
    (inp) => calculateZScore(inp.value, inp.mean, inp.stdDev),
    'Calculate how many standard deviations a data point is from the mean and its probability.',
    ['Enter the data value, population mean, and standard deviation.', 'View the Z-score and one/two-tailed P-values.'],
    ['Statistical hypothesis testing.', 'Quality control.', 'Test score normalization.'],
    'z = (x − μ) / σ',
    [{ question: 'What Z-score is statistically significant?', answer: 'For a two-tailed test at α = 0.05, |Z| > 1.96 is significant. At α = 0.01, |Z| > 2.576.' }]),

  def('log-calculator', 'Logarithm Calculator', 'math',
    'Calculate the logarithm of a number in any base, including log₁₀, ln, and log₂.',
    ['logarithm calculator', 'log calculator', 'natural log calculator', 'ln calculator'],
    [
      numInput('value', 'Value (x)', 1000, 0.0001, undefined, 0.001),
      numInput('base', 'Logarithm Base (a)', 10, 0.0001, undefined, 0.001),
    ],
    (inp) => calculateLog(inp.value, inp.base),
    'Compute logarithm in any base and see log₁₀, ln, and log₂ for comparison.',
    ['Enter the value.', 'Enter the logarithm base.', 'View the result and common log forms.'],
    ['Scientific notation conversion.', 'Information theory (log₂).', 'pH chemistry calculations.'],
    'logₐ(x) = ln(x) / ln(a)  |  log₁₀(x) = log(x)  |  ln(x) = logₑ(x)',
    [{ question: 'What is the natural logarithm (ln)?', answer: 'ln(x) = logₑ(x), where e ≈ 2.71828. It\'s the inverse of the exponential function e^x and appears throughout calculus and science.' }]),

  def('half-life-calculator', 'Half-Life Calculator', 'math',
    'Calculate the remaining quantity of a substance after radioactive decay or any exponential decay process.',
    ['half-life calculator', 'radioactive decay calculator', 'exponential decay'],
    [
      numInput('initial', 'Initial Quantity (N₀)', 1000, 0),
      numInput('halfLife', 'Half-Life (in time units)', 10, 0.001),
      numInput('time', 'Elapsed Time (same units)', 30, 0),
    ],
    (inp) => calculateHalfLife(inp.initial, inp.halfLife, inp.time),
    'Calculate how much of a substance remains after a given time using exponential decay math.',
    ['Enter the initial quantity.', 'Enter the half-life duration.', 'Enter elapsed time in matching units.', 'View remaining quantity and decay table.'],
    ['Nuclear physics problems.', 'Carbon-14 dating.', 'Drug dosage and pharmacokinetics.'],
    'N(t) = N₀ × (½)^(t/t½)  |  Equivalently: N(t) = N₀ × e^(−λt)  where λ = ln(2)/t½',
    [{ question: 'What is a half-life?', answer: 'The time for a quantity to reduce to half its value. Carbon-14 has a half-life of ~5,730 years, used in archaeological dating.' }]),

  def('binary-calculator', 'Binary Calculator', 'math',
    'Convert numbers between binary, decimal, octal, and hexadecimal number systems.',
    ['binary calculator', 'binary to decimal', 'hex converter', 'number base converter'],
    [
      textInput('input', 'Input Number', '255', 'Enter a number in the selected base'),
      selInput('fromBase', 'From Base', 10, [{ label: 'Decimal (Base 10)', value: 10 }, { label: 'Binary (Base 2)', value: 2 }, { label: 'Octal (Base 8)', value: 8 }, { label: 'Hexadecimal (Base 16)', value: 16 }]),
      selInput('toBase', 'Convert To', 2, [{ label: 'Decimal (Base 10)', value: 10 }, { label: 'Binary (Base 2)', value: 2 }, { label: 'Octal (Base 8)', value: 8 }, { label: 'Hexadecimal (Base 16)', value: 16 }]),
    ],
    (inp) => convertNumberBase(String(inp.input), Number(inp.fromBase), Number(inp.toBase)),
    'Convert any integer between decimal, binary, octal, and hexadecimal number systems.',
    ['Enter the number.', 'Select the source and target base.', 'View the converted result and all base representations.'],
    ['Computer science and programming.', 'Digital electronics.', 'Network addressing.'],
    'Decimal → Binary: repeatedly divide by 2 and collect remainders',
    [{ question: 'Why is binary important in computing?', answer: 'Computers use binary (base-2) because digital circuits have two states: on (1) and off (0). All data, instructions, and logic are represented in binary.' }]),

  def('slope-calculator', 'Slope Calculator', 'math',
    'Calculate the slope, y-intercept, and equation of a line passing through two points.',
    ['slope calculator', 'slope of a line', 'rise over run', 'linear equation'],
    [
      numInput('x1', 'X₁', 0, undefined, undefined, 0.001),
      numInput('y1', 'Y₁', 0, undefined, undefined, 0.001),
      numInput('x2', 'X₂', 5, undefined, undefined, 0.001),
      numInput('y2', 'Y₂', 3, undefined, undefined, 0.001),
    ],
    (inp) => calculateSlope(inp.x1, inp.y1, inp.x2, inp.y2),
    'Find slope (m), y-intercept (b), line equation, angle, midpoint, and distance between two coordinate points.',
    ['Enter two points (x₁, y₁) and (x₂, y₂).', 'View slope, y-intercept, line equation, and angle.'],
    ['Algebra and coordinate geometry.', 'Engineering gradient calculations.', 'Physics velocity problems.'],
    'm = (y₂ − y₁) / (x₂ − x₁)  |  y = mx + b  |  b = y₁ − m×x₁',
    [{ question: 'What does negative slope mean?', answer: 'A negative slope means the line goes downward from left to right. It indicates an inverse relationship between x and y.' }]),

  def('scientific-notation-calculator', 'Scientific Notation Calculator', 'math',
    'Convert numbers to and from scientific notation and engineering notation.',
    ['scientific notation calculator', 'scientific notation converter', 'powers of 10'],
    [
      numInput('value', 'Number', 0.000456, undefined, undefined, 0.000001),
    ],
    (inp) => toScientificNotation(inp.value),
    'Express any number in standard scientific notation and engineering notation.',
    ['Enter the number.', 'View in scientific and engineering notation.'],
    ['Physics and chemistry.', 'Astronomy large number handling.', 'Electronics engineering.'],
    'a × 10^b where 1 ≤ |a| < 10',
    [{ question: 'What is engineering notation?', answer: 'Engineering notation uses exponents that are multiples of 3 (kilo=10³, mega=10⁶, giga=10⁹), aligning with SI prefixes.' }]),

  def('permutation-combination-calculator', 'Permutation and Combination Calculator', 'math',
    'Calculate permutations (nPr) and combinations (nCr) with step-by-step factorial calculation.',
    ['permutation calculator', 'combination calculator', 'nPr nCr', 'combinatorics'],
    [
      numInput('n', 'Total Items (n)', 10, 0, 170),
      numInput('r', 'Items Chosen (r)', 3, 0, 170),
    ],
    (inp) => calculatePermComb(inp.n, inp.r),
    'Calculate how many ways you can select or arrange items from a set, with or without regard to order.',
    ['Enter total items (n) and items to choose (r).', 'View permutations nPr (ordered) and combinations nCr (unordered).'],
    ['Lottery probability.', 'Tournament bracket calculations.', 'Password combinations.'],
    'nPr = n! / (n−r)!  |  nCr = n! / [r! × (n−r)!]',
    [{ question: 'When is order important?', answer: 'Use permutations when order matters (e.g., ranking). Use combinations when order doesn\'t matter (e.g., selecting committee members).' }]),

  // ── OTHER ─────────────────────────────────────────────────────────────────

  def('age-calculator', 'Age Calculator', 'other',
    'Calculate exact age in years, months, and days from a birthdate, with total days and weeks.',
    ['age calculator', 'date of birth calculator', 'how old am I'],
    [
      textInput('dob', 'Date of Birth', '1990-01-15', 'YYYY-MM-DD'),
      textInput('targetDate', 'As of Date (leave blank for today)', '', 'YYYY-MM-DD'),
    ],
    (inp) => {
      const dob = new Date(inp.dob);
      const target = inp.targetDate ? new Date(inp.targetDate) : new Date();
      if (isNaN(dob.getTime())) return { primaryResult: { label: 'Age', value: 'Invalid date' }, error: 'Enter a valid date of birth in YYYY-MM-DD format.' };
      if (dob > target) return { primaryResult: { label: 'Age', value: 'Future date' }, error: 'Date of birth cannot be in the future.' };

      let years = target.getFullYear() - dob.getFullYear();
      let months = target.getMonth() - dob.getMonth();
      let days = target.getDate() - dob.getDate();

      if (days < 0) { months--; days += new Date(target.getFullYear(), target.getMonth(), 0).getDate(); }
      if (months < 0) { years--; months += 12; }

      const totalDays = Math.floor((target.getTime() - dob.getTime()) / 86400000);
      const totalWeeks = Math.floor(totalDays / 7);
      const totalMonths = years * 12 + months;
      const nextBirthday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
      if (nextBirthday <= target) nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
      const daysToNext = Math.ceil((nextBirthday.getTime() - target.getTime()) / 86400000);

      return {
        primaryResult: { label: 'Age', value: `${years} years, ${months} months, ${days} days` },
        details: [
          { label: 'Age', value: `${years} years, ${months} months, ${days} days`, highlight: true },
          { label: 'Total Months', value: String(totalMonths) },
          { label: 'Total Weeks', value: String(totalWeeks) },
          { label: 'Total Days', value: totalDays.toLocaleString() },
          { label: 'Next Birthday', value: nextBirthday.toDateString() },
          { label: 'Days Until Next Birthday', value: String(daysToNext) },
        ],
        formula: 'Age = Target Date − Date of Birth (accounting for month lengths and leap years)',
      };
    },
    'Calculate your exact age from birthdate to any target date, with total days, weeks, and months.',
    ['Enter your date of birth.', 'Leave "as of date" blank to use today, or enter a specific date.', 'View exact age in years, months, days, and total day count.'],
    ['Age verification.', 'Birthday countdown.', 'Milestone planning.'],
    'Age = Target Date − Date of Birth',
    [{ question: 'How are partial months calculated?', answer: 'If the target day is before the birth day in the month, the calculator borrows days from the previous month for accuracy.' }],
    true),

  def('date-calculator', 'Date Calculator', 'other',
    'Calculate the number of days between two dates, or add and subtract days from a date.',
    ['date calculator', 'days between dates', 'date difference calculator'],
    [
      selInput('mode', 'Mode', 'difference', [{ label: 'Days between two dates', value: 'difference' }, { label: 'Add/subtract days from a date', value: 'offset' }]),
      textInput('date1', 'Start Date', new Date().toISOString().split('T')[0], 'YYYY-MM-DD'),
      textInput('date2', 'End Date', new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0], 'YYYY-MM-DD'),
      numInput('daysOffset', 'Days to Add (negative = subtract)', 90, undefined, undefined, 1),
    ],
    (inp) => {
      if (inp.mode === 'difference') {
        const d1 = new Date(inp.date1); const d2 = new Date(inp.date2);
        if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return { primaryResult: { label: 'Difference', value: 'Invalid dates' }, error: 'Enter valid dates in YYYY-MM-DD format.' };
        const diff = Math.round((d2.getTime() - d1.getTime()) / 86400000);
        const absD = Math.abs(diff);
        const weeks = Math.floor(absD / 7);
        const rem = absD % 7;
        const months = Math.abs(d2.getMonth() - d1.getMonth() + (d2.getFullYear() - d1.getFullYear()) * 12);
        return {
          primaryResult: { label: 'Days Between Dates', value: `${diff} days` },
          details: [
            { label: 'Start Date', value: d1.toDateString() },
            { label: 'End Date', value: d2.toDateString() },
            { label: 'Total Days', value: `${diff} days`, highlight: true },
            { label: 'Weeks + Days', value: `${weeks} weeks and ${rem} days` },
            { label: 'Approximate Months', value: `${months} months` },
            { label: 'Business Days (est.)', value: `≈ ${Math.round(absD * 5 / 7)} days` },
          ],
          formula: 'Difference = End Date − Start Date (in days)',
        };
      } else {
        const start = new Date(inp.date1);
        if (isNaN(start.getTime())) return { primaryResult: { label: 'Result', value: 'Invalid date' }, error: 'Enter a valid start date.' };
        const result = new Date(start.getTime() + inp.daysOffset * 86400000);
        return {
          primaryResult: { label: 'Resulting Date', value: result.toDateString() },
          details: [
            { label: 'Start Date', value: start.toDateString() },
            { label: `${inp.daysOffset >= 0 ? '+' : ''}${inp.daysOffset} days`, value: '' },
            { label: 'Result Date', value: result.toDateString(), highlight: true },
            { label: 'Day of Week', value: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][result.getDay()] },
          ],
          formula: `Result = Start Date + ${inp.daysOffset} days`,
        };
      }
    },
    'Calculate the exact number of days between two dates, or find a future or past date by adding/subtracting days.',
    ['Select mode: date difference or add/subtract.', 'Enter your dates.', 'View the result with weeks, months, and business day estimates.'],
    ['Project deadline calculation.', 'Event planning.', 'Contract term calculation.', 'Due date estimation.'],
    'Date Difference = (End Date − Start Date) in milliseconds / 86,400,000',
    [{ question: 'How are business days calculated?', answer: 'Business days exclude Saturdays and Sundays. This calculator provides an estimate of 5/7ths of calendar days. For exact business day counts including holidays, use a specialized tool.' }],
    true),

  def('time-calculator', 'Time Calculator', 'other',
    'Add and subtract hours, minutes, and seconds to calculate total duration or time differences.',
    ['time calculator', 'time duration calculator', 'add time', 'subtract time'],
    [
      numInput('h1', 'Hours 1', 2, 0),
      numInput('m1', 'Minutes 1', 30, 0, 59),
      numInput('s1', 'Seconds 1', 0, 0, 59),
      selInput('op', 'Operation', '+', [{ label: 'Add', value: '+' }, { label: 'Subtract', value: '-' }]),
      numInput('h2', 'Hours 2', 1, 0),
      numInput('m2', 'Minutes 2', 45, 0, 59),
      numInput('s2', 'Seconds 2', 30, 0, 59),
    ],
    (inp) => {
      const t1 = inp.h1 * 3600 + inp.m1 * 60 + inp.s1;
      const t2 = inp.h2 * 3600 + inp.m2 * 60 + inp.s2;
      const totalSec = inp.op === '+' ? t1 + t2 : Math.abs(t1 - t2);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      return {
        primaryResult: { label: 'Result', value: `${h}h ${m}m ${s}s` },
        details: [
          { label: 'Time 1', value: `${inp.h1}h ${inp.m1}m ${inp.s1}s` },
          { label: 'Operation', value: inp.op === '+' ? 'Add' : 'Subtract' },
          { label: 'Time 2', value: `${inp.h2}h ${inp.m2}m ${inp.s2}s` },
          { label: 'Result', value: `${h}h ${m}m ${s}s`, highlight: true },
          { label: 'Total Minutes', value: String(Math.floor(totalSec / 60)) },
          { label: 'Total Seconds', value: String(totalSec) },
        ],
        formula: 'Convert all to seconds, add/subtract, convert back to h/m/s',
      };
    },
    'Add or subtract durations expressed in hours, minutes, and seconds.',
    ['Enter the two time durations.', 'Select add or subtract.', 'View the result in hours, minutes, and seconds.'],
    ['Work hour calculations.', 'Sports timing.', 'Recipe and cooking time management.'],
    'Total = (H₁×3600 + M₁×60 + S₁) ± (H₂×3600 + M₂×60 + S₂)',
    [{ question: 'How do I handle overnight time spans?', answer: 'For overnight spans (e.g., 11 PM to 7 AM), add 24 hours to the later time: 31:00 − 23:00 = 8 hours.' }]),

  def('concrete-calculator', 'Concrete Calculator', 'other',
    'Calculate the volume of concrete needed for slabs, footings, columns, and walls in cubic yards.',
    ['concrete calculator', 'concrete volume', 'concrete estimator', 'cubic yards concrete'],
    [
      selInput('shape', 'Structure Type', 'slab', [{ label: 'Slab (L × W × Thickness)', value: 'slab' }, { label: 'Footing (L × W × Depth)', value: 'footing' }, { label: 'Column (Diameter × Height)', value: 'column' }, { label: 'Wall (L × H × Thickness)', value: 'wall' }]),
      numInput('dim1', 'Length (ft)', 12, 0.1),
      numInput('dim2', 'Width / Height (ft)', 12, 0.1),
      numInput('dim3', 'Thickness / Depth (inches for slab/wall, ft for footing)', 4, 0.1),
      numInput('price', 'Concrete Price ($/yd³)', 125, 0),
    ],
    (inp) => calculateConcrete(inp.shape, inp.dim1, inp.dim2, inp.dim3, inp.price),
    'Estimate how much concrete to order for your project, in cubic yards, with bag equivalents and cost estimate.',
    ['Select the structure type.', 'Enter the dimensions.', 'View cubic yards, bag count, and estimated cost.'],
    ['Patio and driveway slabs.', 'Foundation footings.', 'Column piers and posts.'],
    'Volume (ft³) = L × W × Thickness_ft  |  Volume (yd³) = ft³ / 27',
    [{ question: 'Should I order extra concrete?', answer: 'Order 5-10% extra to account for uneven subgrade, spillage, and minor miscalculations. It is cheaper than a second delivery.' }],
    true),

  def('ip-subnet-calculator', 'IP Subnet Calculator', 'other',
    'Calculate network address, broadcast address, usable host range, and wildcard mask for any IPv4 subnet.',
    ['ip subnet calculator', 'cidr calculator', 'subnet mask calculator', 'network calculator'],
    [
      textInput('ip', 'IPv4 Address', '192.168.1.100', 'e.g. 192.168.1.0'),
      numInput('cidr', 'CIDR Prefix Length', 24, 0, 32),
    ],
    (inp) => calculateIPSubnet(inp.ip || '192.168.1.1', inp.cidr),
    'Calculate all subnet properties for an IPv4 address and CIDR prefix, including host range and mask.',
    ['Enter an IPv4 address.', 'Enter the CIDR prefix (0-32).', 'View network address, broadcast, host range, and usable host count.'],
    ['Network engineering and design.', 'Firewall and ACL configuration.', 'IT infrastructure planning.'],
    'Subnet Mask = 32 leading 1-bits followed by (32−CIDR) 0-bits',
    [{ question: 'What does /24 mean?', answer: '/24 means 24 bits of the address are the network portion. This gives 2^8 = 256 total addresses (254 usable hosts). Subnet mask = 255.255.255.0.' }]),

  def('unit-converter', 'Conversion Calculator', 'other',
    'Convert between units of length, area, volume, mass, temperature, speed, pressure, energy, data, and more.',
    ['unit converter', 'measurement converter', 'conversion calculator', 'metric converter'],
    [
      selInput('category', 'Category', 'length', [
        { label: 'Length', value: 'length' }, { label: 'Area', value: 'area' },
        { label: 'Volume', value: 'volume' }, { label: 'Mass / Weight', value: 'mass' },
        { label: 'Temperature', value: 'temperature' }, { label: 'Speed', value: 'speed' },
        { label: 'Pressure', value: 'pressure' }, { label: 'Energy', value: 'energy' },
        { label: 'Power', value: 'power' }, { label: 'Data', value: 'data' },
        { label: 'Time', value: 'time' }, { label: 'Angle', value: 'angle' },
      ]),
      numInput('value', 'Value', 1, undefined, undefined, 0.000001),
      textInput('from', 'From Unit (e.g. km, lb, c, mph)', 'km'),
      textInput('to', 'To Unit (e.g. miles, kg, f, kph)', 'miles'),
    ],
    (inp) => convertUnit(inp.value, inp.category, inp.from, inp.to),
    'Convert between any units in a wide range of measurement categories instantly.',
    ['Select the measurement category.', 'Enter the value.', 'Type the from and to unit abbreviations.', 'View the converted result.'],
    ['Science and engineering.', 'International travel.', 'Cooking and recipes.', 'DIY and construction.'],
    'Converted Value = (Input × From Factor) / To Factor',
    [{ question: 'What unit abbreviations are supported?', answer: 'Common abbreviations: km, m, cm, ft, in, miles, kg, lb, g, oz, c/f/k (temperature), mph, kph, ms, pa, kpa, j, kj, w, kw.' }],
    true),

  def('square-footage-calculator', 'Square Footage Calculator', 'other',
    'Calculate square footage of rooms, spaces, or areas for flooring, painting, and construction.',
    ['square footage calculator', 'room area calculator', 'square feet calculator'],
    [
      numInput('length', 'Length (feet)', 15, 0.1),
      numInput('width', 'Width (feet)', 12, 0.1),
    ],
    (inp) => calculateSquareFootage([{ length: inp.length, width: inp.width, name: 'Room 1' }]),
    'Calculate the square footage of a room or space from its length and width dimensions.',
    ['Enter room length and width in feet.', 'View area in square feet, square yards, and square meters.'],
    ['Flooring material estimation.', 'Painting area calculation.', 'Property listing.'],
    'Area = Length × Width  |  1 sq yd = 9 sq ft  |  1 sq ft = 0.0929 m²',
    [{ question: 'How much flooring do I need?', answer: 'Calculate square footage then add 10-15% for waste and cuts. Always round up to the nearest full box/bundle.' }]),

  def('fuel-cost-calculator', 'Fuel Cost Calculator', 'other',
    'Calculate trip fuel cost and gas mileage based on distance, fuel efficiency, and gas price.',
    ['fuel cost calculator', 'gas cost calculator', 'trip cost calculator', 'mpg calculator'],
    [
      numInput('distance', 'Trip Distance (miles)', 250, 0.1),
      numInput('mpg', 'Fuel Efficiency (MPG)', 30, 1, 200, 0.1),
      numInput('pricePerGallon', 'Gas Price ($/gallon)', 3.50, 0.01, undefined, 0.01),
    ],
    (inp) => calculateFuelCost(inp.distance, inp.mpg, inp.pricePerGallon),
    'Calculate exactly how much fuel and money your trip will cost based on your vehicle\'s fuel efficiency.',
    ['Enter the trip distance.', 'Input your vehicle\'s MPG.', 'Enter current gas price.', 'View total fuel cost and gallons needed.'],
    ['Road trip planning.', 'Commute cost estimation.', 'Comparing gas-powered vs electric vehicle costs.'],
    'Gallons = Distance / MPG  |  Cost = Gallons × Price per Gallon',
    [{ question: 'How do I find my vehicle\'s MPG?', answer: 'Fill the tank, reset the trip meter, drive normally, then fill again. MPG = Miles driven / Gallons filled. Or check fueleconomy.gov for EPA ratings.' }]),

  def('electricity-calculator', 'Electricity Cost Calculator', 'other',
    'Calculate how much electricity an appliance uses and what it costs to operate.',
    ['electricity cost calculator', 'power consumption calculator', 'electric bill calculator', 'kwh calculator'],
    [
      numInput('watts', 'Appliance Power (Watts)', 1500, 0.1),
      numInput('hoursPerDay', 'Usage (Hours per Day)', 3, 0, 24, 0.5),
      numInput('days', 'Number of Days', 30, 1, 365),
      numInput('rate', 'Electricity Rate ($/kWh)', 0.13, 0.01, undefined, 0.001),
    ],
    (inp) => calculateElectricityCost(inp.watts, inp.hoursPerDay, inp.days, inp.rate),
    'Find out how much any appliance costs to run and estimate your monthly electricity bill.',
    ['Enter the appliance wattage (check the label).', 'Set daily usage hours and number of days.', 'Enter your electricity rate from your bill.', 'View total kWh and cost.'],
    ['Finding energy hogs at home.', 'Solar panel sizing.', 'Comparing appliance efficiency.'],
    'Energy (kWh) = Watts / 1000 × Hours × Days  |  Cost = kWh × Rate ($/kWh)',
    [{ question: 'What is the average US electricity rate?', answer: 'The US average is approximately $0.13/kWh, though rates vary from $0.09 (Louisiana) to over $0.35 (Hawaii).' }]),

  def('ip-subnet-calculator', 'IP Subnet Calculator', 'other',
    'IPv4 subnet mask and host range calculator.',
    ['subnet', 'cidr', 'ip subnet'],
    [
      textInput('ip', 'IP Address', '10.0.0.1'),
      numInput('cidr', 'CIDR', 16, 0, 32),
    ],
    (inp) => calculateIPSubnet(inp.ip, inp.cidr),
    'Calculate subnet boundaries.',
    ['Enter IP and CIDR.', 'View network bounds.'],
    ['Network admin.'],
    'Subnet Mask = /CIDR prefix 1-bits',
    [{ question: 'What is /16?', answer: '65,534 usable hosts, subnet mask 255.255.0.0.' }]),

  def('wind-chill-calculator', 'Wind Chill Calculator', 'other',
    'Calculate the apparent temperature (wind chill) based on air temperature and wind speed.',
    ['wind chill calculator', 'apparent temperature', 'feels like temperature'],
    [
      numInput('tempF', 'Temperature (°F)', 30, -60, 50),
      numInput('windMph', 'Wind Speed (mph)', 20, 3, 100),
    ],
    (inp) => calculateWindChill(inp.tempF, inp.windMph),
    'The wind chill calculator shows how cold it really feels when wind increases heat loss from exposed skin.',
    ['Enter the air temperature (must be ≤ 50°F).', 'Enter wind speed (must be ≥ 3 mph).', 'View the apparent temperature.'],
    ['Winter outdoor activity planning.', 'Cold weather safety.', 'Weather reporting.'],
    'WC = 35.74 + 0.6215T − 35.75V^0.16 + 0.4275T × V^0.16  (NWS formula)',
    [{ question: 'Why does wind feel colder?', answer: 'Wind increases the rate of heat loss from your body by removing the thin layer of warm air near your skin, making you feel colder faster.' }]),

  def('heat-index-calculator', 'Heat Index Calculator', 'other',
    'Calculate the apparent temperature ("feels like") based on air temperature and relative humidity.',
    ['heat index calculator', 'feels like temperature', 'humidity temperature'],
    [
      numInput('tempF', 'Temperature (°F)', 95, 70, 130),
      numInput('humidity', 'Relative Humidity (%)', 65, 1, 100),
    ],
    (inp) => calculateHeatIndex(inp.tempF, inp.humidity),
    'The heat index shows how hot it actually feels when humidity is factored in, affecting the body\'s ability to cool itself through sweat evaporation.',
    ['Enter the air temperature.', 'Enter relative humidity.', 'View heat index and danger level.'],
    ['Outdoor event safety planning.', 'Athletic performance monitoring.', 'HVAC system sizing.'],
    'NWS Rothfusz regression equation',
    [{ question: 'When is heat dangerous?', answer: 'Heat index above 103°F is dangerous. Above 130°F is extreme danger with high risk of heat stroke.' }]),

  def('password-generator', 'Password Generator', 'other',
    'Generate strong, secure random passwords with customizable length and character sets.',
    ['password generator', 'strong password', 'random password generator', 'secure password'],
    [
      numInput('length', 'Password Length', 16, 4, 128),
      selInput('upper', 'Uppercase Letters (A-Z)', 'true', [{ label: 'Include', value: 'true' }, { label: 'Exclude', value: 'false' }]),
      selInput('lower', 'Lowercase Letters (a-z)', 'true', [{ label: 'Include', value: 'true' }, { label: 'Exclude', value: 'false' }]),
      selInput('numbers', 'Numbers (0-9)', 'true', [{ label: 'Include', value: 'true' }, { label: 'Exclude', value: 'false' }]),
      selInput('symbols', 'Symbols (!@#$...)', 'true', [{ label: 'Include', value: 'true' }, { label: 'Exclude', value: 'false' }]),
      selInput('noAmbiguous', 'Exclude Ambiguous Characters (0, O, l, 1)', 'false', [{ label: 'No — include all', value: 'false' }, { label: 'Yes — exclude ambiguous', value: 'true' }]),
    ],
    (inp) => generatePassword(inp.length, inp.upper === 'true', inp.lower === 'true', inp.numbers === 'true', inp.symbols === 'true', inp.noAmbiguous === 'true'),
    'Generate cryptographically-suitable random passwords for any account or application.',
    ['Set the desired length (12-16+ recommended).', 'Select which character types to include.', 'Click Calculate to generate a new password.', 'Copy the password immediately — it is not stored.'],
    ['Creating new account passwords.', 'WiFi network passwords.', 'API key generation.', 'Secure note protection.'],
    'Random selection from charset. Entropy = log₂(charsetSize^length)',
    [
      { question: 'What makes a strong password?', answer: 'Length is the most important factor. A 16-character password with mixed character types has ~100+ bits of entropy, which is extremely strong.' },
      { question: 'Are generated passwords stored?', answer: 'No. Passwords are generated entirely in your browser and are never transmitted to any server.' },
    ],
    true),

  def('roman-numeral-converter', 'Roman Numeral Converter', 'other',
    'Convert between Arabic numbers and Roman numerals in both directions.',
    ['roman numeral converter', 'roman numeral calculator', 'arabic to roman', 'roman to arabic'],
    [
      selInput('mode', 'Conversion Direction', 'to_roman', [{ label: 'Arabic → Roman', value: 'to_roman' }, { label: 'Roman → Arabic', value: 'from_roman' }]),
      textInput('input', 'Enter Number or Roman Numeral', '2024'),
    ],
    (inp) => convertRomanNumeral(inp.input, inp.mode),
    'Convert Arabic numbers (1–3999) to Roman numerals and vice versa using standard subtractive notation.',
    ['Select conversion direction.', 'Enter the number or Roman numeral.', 'View the result.'],
    ['History and education.', 'Clock and decorative numbering.', 'Formal document numbering.'],
    'Subtractive notation: IV=4, IX=9, XL=40, XC=90, CD=400, CM=900',
    [{ question: 'What is the largest Roman numeral?', answer: 'Standard Roman numerals go up to 3,999 (MMMCMXCIX). Larger numbers require special notation.' }]),

  def('bandwidth-calculator', 'Bandwidth Calculator', 'other',
    'Calculate file download or upload time based on file size and internet connection speed.',
    ['bandwidth calculator', 'download time calculator', 'internet speed calculator', 'file transfer time'],
    [
      numInput('sizeMB', 'File Size (MB)', 500, 0.001, undefined, 0.001),
      numInput('speedMbps', 'Connection Speed (Mbps)', 100, 0.01, undefined, 0.1),
    ],
    (inp) => calculateBandwidth(inp.sizeMB, inp.speedMbps),
    'Calculate how long it will take to download or upload a file at your current internet speed.',
    ['Enter the file size in MB.', 'Enter your connection speed in Mbps.', 'View transfer time.'],
    ['Video streaming requirements.', 'Backup planning.', 'Internet plan comparison.'],
    'Time (s) = (File Size in bits) / Speed (bps)  |  File bits = File MB × 8,000,000',
    [{ question: 'Why is actual download speed slower than advertised?', answer: 'ISP speeds are maximum rates under ideal conditions. Actual speeds are affected by network congestion, distance, and protocol overhead.' }]),

  def('molecular-weight-calculator', 'Molecular Weight Calculator', 'other',
    'Calculate the molecular weight (molar mass) of any chemical compound from its formula.',
    ['molecular weight calculator', 'molar mass calculator', 'chemical formula calculator'],
    [
      textInput('formula', 'Chemical Formula', 'H2O', 'e.g. H2O, CO2, Ca(OH)2, C6H12O6'),
    ],
    (inp) => calculateMolecularWeight(inp.formula || 'H2O'),
    'Calculate the molar mass of any compound by parsing its chemical formula and summing atomic weights.',
    ['Enter the chemical formula using proper element symbols (e.g., H2O, CO2).', 'Use parentheses for groups: Ca(OH)2.', 'View the total molecular weight and element breakdown.'],
    ['Chemistry class calculations.', 'Stoichiometry.', 'Reagent preparation.', 'Drug formulation.'],
    'MW = Σ (Atomic Weight × Atom Count)',
    [{ question: 'What is the molecular weight of water?', answer: 'H₂O: H×2 = 2.016 + O×1 = 15.999 = 18.015 g/mol.' }]),

  def('base64-calculator', 'Base64 Encoder / Decoder', 'other',
    'Encode text to Base64 or decode Base64 strings back to plain text.',
    ['base64 encoder', 'base64 decoder', 'base64 converter', 'encode decode base64'],
    [
      selInput('mode', 'Mode', 'base64_encode', [{ label: 'Encode Text → Base64', value: 'base64_encode' }, { label: 'Decode Base64 → Text', value: 'base64_decode' }]),
      textInput('text', 'Input Text or Base64', 'Hello, World!'),
    ],
    (inp) => encodeDecodeText(inp.text || '', inp.mode),
    'Convert plain text to Base64 encoding for use in URLs, emails, and APIs, or decode Base64 back to readable text.',
    ['Select encode or decode mode.', 'Paste your text or Base64 string.', 'View the output immediately.'],
    ['API authentication strings.', 'Email MIME encoding.', 'Data URI generation.', 'Web token handling.'],
    'Base64 encodes 3 bytes → 4 ASCII characters (33% size increase)',
    [{ question: 'Is Base64 encryption?', answer: 'No. Base64 is encoding, not encryption. It changes the format but does not provide any security. Anyone can decode a Base64 string.' }]),

  def('url-encoder', 'URL Encoder / Decoder', 'other',
    'URL-encode special characters for safe inclusion in URLs, or decode percent-encoded URLs.',
    ['url encoder', 'url decoder', 'percent encoding', 'urlencode'],
    [
      selInput('mode', 'Mode', 'url_encode', [{ label: 'Encode URL/Text', value: 'url_encode' }, { label: 'Decode URL', value: 'url_decode' }]),
      textInput('text', 'Input Text or URL', 'Hello World! How are you?'),
    ],
    (inp) => encodeDecodeText(inp.text || '', inp.mode),
    'Safely encode any string for use in URL query parameters, or decode a percent-encoded URL back to readable text.',
    ['Select encode or decode.', 'Enter the text or URL.', 'View the encoded/decoded result.'],
    ['Building API request URLs.', 'Form submission debugging.', 'Web development.'],
    'Percent encoding: special chars → %XX hex representation (RFC 3986)',
    [{ question: 'What characters must be encoded in URLs?', answer: 'Spaces, &, =, +, ?, #, and many special characters must be percent-encoded. Safe characters: A-Z, a-z, 0-9, -, _, ., ~' }]),

];

// deduplicate by id (keep first occurrence)
const seen = new Set<string>();
export const ALL_CALCULATORS = _RAW_CALCULATORS.filter(c => {
  if (seen.has(c.id)) return false;
  seen.add(c.id);
  return true;
});

export function getCalculatorById(id: string): CalculatorDefinition | undefined {
  return ALL_CALCULATORS.find(c => c.id === id);
}

export function getCalculatorsByCategory(cat: string): CalculatorDefinition[] {
  return ALL_CALCULATORS.filter(c => c.category === cat);
}

export function searchCalculators(q: string): CalculatorDefinition[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  return ALL_CALCULATORS.filter(c =>
    c.title.toLowerCase().includes(query) ||
    c.keywords.some(k => k.includes(query)) ||
    c.description.toLowerCase().includes(query)
  );
}
