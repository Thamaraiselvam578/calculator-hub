// Master TypeScript interfaces for the calculator platform

export interface CalculatorInputOption {
  label: string;
  value: string | number;
}

export interface CalculatorInputField {
  name: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'date' | 'textarea' | 'radio' | 'checkbox';
  defaultValue?: any;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  unit?: string;
  helpText?: string;
  options?: CalculatorInputOption[];
  required?: boolean;
}

export interface CalculationResultDetail {
  label: string;
  value: string;
  highlight?: boolean;
  indent?: boolean;
}

export interface CalculationTableRow {
  [key: string]: string | number;
}

export interface CalculationOutput {
  primaryResult: {
    label: string;
    value: string;
    unit?: string;
    subtext?: string;
  };
  details?: CalculationResultDetail[];
  tableHeaders?: string[];
  tableRows?: CalculationTableRow[];
  formula?: string;
  error?: string;
  disclaimer?: string;
}

export interface CalculatorFaq {
  question: string;
  answer: string;
}

export type CalculatorCategory = 'financial' | 'fitness' | 'math' | 'other';

export interface CalculatorDefinition {
  id: string;
  title: string;
  shortTitle: string;
  category: CalculatorCategory;
  categoryTitle: string;
  path: string;
  description: string;
  keywords: string[];
  popular?: boolean;
  inputs: CalculatorInputField[];
  calculate: (inputs: Record<string, any>) => CalculationOutput;
  purposeText: string;
  howToUseSteps: string[];
  useCases: string[];
  formulaText: string;
  faqs: CalculatorFaq[];
}
