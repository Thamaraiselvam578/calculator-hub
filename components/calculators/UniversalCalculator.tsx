'use client';

import { useState, useRef } from 'react';
import { CalculatorDefinition, CalculatorInputField, CalculationOutput } from '@/lib/calculators/types';
import { getCalculatorById } from '@/lib/calculators/registry';

interface UniversalCalculatorProps {
  calcId: string;
}

function InputField({
  field,
  value,
  onChange,
}: {
  field: CalculatorInputField;
  value: any;
  onChange: (name: string, val: any) => void;
}) {
  if (field.type === 'select') {
    return (
      <div className="input-group">
        <label className="input-label">{field.label}</label>
        {field.helpText && <p className="input-help">{field.helpText}</p>}
        <select
          id={field.name}
          value={value ?? field.defaultValue}
          onChange={(e) => onChange(field.name, e.target.value)}
        >
          {field.options?.map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (field.type === 'textarea') {
    return (
      <div className="input-group">
        <label className="input-label" htmlFor={field.name}>{field.label}</label>
        {field.helpText && <p className="input-help">{field.helpText}</p>}
        <textarea
          id={field.name}
          rows={5}
          value={value ?? field.defaultValue ?? ''}
          placeholder={field.placeholder}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="block w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono"
        />
      </div>
    );
  }
  return (
    <div className="input-group">
      <label className="input-label" htmlFor={field.name}>
        {field.label}
        {field.unit && <span className="text-gray-400 font-normal ml-1">({field.unit})</span>}
      </label>
      {field.helpText && <p className="input-help">{field.helpText}</p>}
      <input
        id={field.name}
        type={field.type === 'text' || field.type === 'date' ? field.type : 'number'}
        value={value ?? field.defaultValue ?? ''}
        min={field.min}
        max={field.max}
        step={field.step}
        placeholder={field.placeholder}
        onChange={(e) =>
          onChange(
            field.name,
            field.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value,
          )
        }
      />
    </div>
  );
}

function ResultPanel({ result }: { result: CalculationOutput }) {
  const [showTable, setShowTable] = useState(false);

  return (
    <div className="mt-5">
      {result.error && (
        <div className="error-box mb-4">{result.error}</div>
      )}

      {/* Primary result */}
      <div className="result-panel mb-4">
        <div className="result-label">{result.primaryResult.label}</div>
        <div className="result-primary">{result.primaryResult.value}</div>
        {result.primaryResult.subtext && (
          <div className="result-subtext">{result.primaryResult.subtext}</div>
        )}
      </div>

      {/* Details */}
      {result.details && result.details.length > 0 && (
        <div className="calc-card mb-4">
          <div className="px-4 py-3">
            <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">Breakdown</h3>
            {result.details.map((d, i) => (
              <div
                key={i}
                className={`detail-row ${d.highlight ? 'detail-row-highlight font-bold' : ''}`}
              >
                <span className="detail-row-label text-xs">{d.label}</span>
                <span className={`detail-row-value text-xs ${d.highlight ? 'text-blue-700' : ''}`}>
                  {d.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Formula */}
      {result.formula && (
        <div className="formula-box text-xs">
          <span className="font-semibold text-gray-600 mr-2">Formula:</span>
          {result.formula}
        </div>
      )}

      {/* Amortization / Data Table */}
      {result.tableHeaders && result.tableRows && result.tableRows.length > 0 && (
        <div className="mt-4">
          <button
            onClick={() => setShowTable(!showTable)}
            className="btn-secondary text-xs mb-2"
          >
            {showTable ? 'Hide Table' : `Show Full Table (${result.tableRows.length} rows)`}
          </button>
          {showTable && (
            <div className="overflow-auto max-h-96 border border-gray-200 rounded">
              <table className="calc-table">
                <thead>
                  <tr>
                    {result.tableHeaders.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.tableRows.map((row, i) => (
                    <tr key={i}>
                      {result.tableHeaders!.map((h) => (
                        <td key={h}>{String(row[h] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Disclaimer */}
      {result.disclaimer && (
        <div className="disclaimer-box mt-4 text-xs">{result.disclaimer}</div>
      )}
    </div>
  );
}

export default function UniversalCalculator({ calcId }: UniversalCalculatorProps) {
  const calculator = getCalculatorById(calcId);

  // Build default values from field definitions
  const buildDefaults = (calc: CalculatorDefinition) => {
    const vals: Record<string, any> = {};
    calc.inputs.forEach((field) => {
      vals[field.name] = field.defaultValue ?? (field.type === 'number' ? 0 : '');
    });
    return vals;
  };

  const [values, setValues] = useState<Record<string, any>>(
    calculator ? buildDefaults(calculator) : {},
  );
  const [result, setResult] = useState<CalculationOutput | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  if (!calculator) {
    return (
      <div className="error-box">
        Calculator "{calcId}" not found in registry.
      </div>
    );
  }

  function handleChange(name: string, val: any) {
    setValues((prev) => ({ ...prev, [name]: val }));
  }

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const output = calculator!.calculate(values);
      setResult(output);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    } catch (err: any) {
      setResult({
        primaryResult: { label: 'Error', value: 'Calculation failed' },
        error: err.message || 'An unexpected error occurred.',
      });
    }
  }

  function handleReset() {
    setValues(buildDefaults(calculator!));
    setResult(null);
  }

  return (
    <div>
      <form onSubmit={handleCalculate} noValidate>
        {/* Inputs */}
        <div className="grid gap-0">
          {calculator.inputs.map((field) => (
            <InputField
              key={field.name}
              field={field}
              value={values[field.name]}
              onChange={handleChange}
            />
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 mt-4">
          <button type="submit" className="btn-primary">
            Calculate
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary">
            Clear
          </button>
        </div>
      </form>

      {/* Result */}
      <div ref={resultRef}>
        {result && <ResultPanel result={result} />}
      </div>
    </div>
  );
}
