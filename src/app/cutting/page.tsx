'use client';

import { useState } from 'react';
import LogoutButton from '@/components/LogoutButton';

const BAR_LENGTH = 650;

type Cut = {
  length: number | null;
  quantity: number | null;
};

export default function CuttingPage() {
  const [numCuts, setNumCuts] = useState('');
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [warning, setWarning] = useState(false);
  const [errors, setErrors] = useState<{ length: boolean; quantity: boolean }[]>([]);

  const handleNumChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    if (raw === '') {
      setNumCuts('');
      setCuts([]);
      setErrors([]);
      setResult(null);
      setWarning(false);
      return;
    }

    const value = parseInt(raw);
    if (!isNaN(value) && value > 0) {
      const clean = String(value);
      setNumCuts(clean);
      const count = parseInt(clean);
      setCuts(Array.from({ length: count }, () => ({ length: null, quantity: null })));
      setErrors(Array.from({ length: count }, () => ({ length: false, quantity: false })));
      setResult(null);
      setWarning(false);
    }
  };

  const handleCutChange = (index: number, key: 'length' | 'quantity', value: number) => {
    const updatedCuts = [...cuts];
    updatedCuts[index][key] = isNaN(value) ? null : value;
    setCuts(updatedCuts);

    const updatedErrors = [...errors];
    updatedErrors[index][key] = false;
    setErrors(updatedErrors);
  };

  const applyScrapHelper = (cut: number, scraps: number[]): boolean => {
    const index = scraps.findIndex(s => s >= cut);
    if (index !== -1) {
      const leftover = scraps[index] - cut;
      scraps.splice(index, 1);
      if (leftover > 0) scraps.push(leftover);
      return true;
    }
    return false;
  };

  const calculateBars = (length: number, quantity: number, scraps: number[]): number => {
    let bars = 1;
    let done = 0;
    let remaining = BAR_LENGTH;

    while (done < quantity) {
      if (!applyScrapHelper(length, scraps)) {
        remaining -= length;

        if (done === quantity - 1) {
          scraps.push(remaining);
        } else if (remaining < length) {
          scraps.push(remaining);
          bars++;
          remaining = BAR_LENGTH;
        }
      }

      scraps.sort((a, b) => a - b);
      done++;
    }

    return bars;
  };

  const isTightFit = (scraps: number[]): boolean => {
    return scraps.some(s => s <= 10);
  };

  const handleCalculate = () => {
    const updatedErrors = cuts.map(cut => ({
      length: cut.length === null || cut.length <= 0,
      quantity: cut.quantity === null || cut.quantity <= 0,
    }));

    const hasError = updatedErrors.some(err => err.length || err.quantity);
    setErrors(updatedErrors);

    if (hasError) {
      setResult(null);
      setWarning(false);
      return;
    }

    const sortedCuts = [...cuts].sort((a, b) => (b.length ?? 0) - (a.length ?? 0));
    const scraps: number[] = [];
    const totalBars = sortedCuts.reduce(
      (sum, cut) => sum + calculateBars(cut.length!, cut.quantity!, scraps),
      0
    );

    setResult(`Necesitas ${totalBars} barras.`);
    setWarning(isTightFit(scraps));
  };

  const handleEnterKey = (
    e: React.KeyboardEvent<HTMLInputElement>,
    isLastInput: boolean
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const form = e.currentTarget.form;
      if (!form) return;

      const idx = Array.from(form.elements).indexOf(e.currentTarget);
      const next = form.elements[idx + 1] as HTMLElement;

      if (isLastInput || !next) {
        handleCalculate();
      } else {
        next.focus();
      }
    }
  };

  const parsedNumCuts = parseInt(numCuts);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-3xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Herramienta de corte</h1>
          <LogoutButton />
        </div>

        <form>
          <label className="block mb-2 font-medium">
            ¿Cuántas medidas diferentes deseas ingresar?
          </label>
          <input
            type="number"
            min={1}
            value={numCuts}
            onChange={handleNumChange}
            onKeyDown={(e) => handleEnterKey(e, false)}
            className="border rounded p-2 w-full mb-4"
          />

          {cuts.map((cut, index) => {
            const isLastInput = index === cuts.length - 1;
            return (
              <div key={index} className="mb-4 border p-4 rounded bg-white shadow-sm">
                <h3 className="font-semibold mb-2">Medida #{index + 1}</h3>

                <label className="block mb-1">Longitud del corte (mm):</label>
                <input
                  type="number"
                  step="any"
                  value={cut.length ?? ''}
                  onChange={(e) =>
                    handleCutChange(index, 'length', parseFloat(e.target.value))
                  }
                  onKeyDown={(e) => handleEnterKey(e, false)}
                  className={`border rounded p-2 w-full mb-1 ${errors[index]?.length ? 'border-red-500' : ''}`}
                />
                {errors[index]?.length && (
                  <p className="text-red-500 text-sm mb-2">Introduce una longitud válida mayor que 0.</p>
                )}

                <label className="block mb-1">Cantidad:</label>
                <input
                  type="number"
                  min={1}
                  value={cut.quantity ?? ''}
                  onChange={(e) =>
                    handleCutChange(index, 'quantity', parseInt(e.target.value))
                  }
                  onKeyDown={(e) => handleEnterKey(e, isLastInput)}
                  className={`border rounded p-2 w-full ${errors[index]?.quantity ? 'border-red-500' : ''}`}
                />
                {errors[index]?.quantity && (
                  <p className="text-red-500 text-sm">Introduce una cantidad válida mayor que 0.</p>
                )}
              </div>
            );
          })}
        </form>

        {parsedNumCuts > 0 && (
          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => {
                setCuts([]);
                setNumCuts('');
                setResult(null);
                setWarning(false);
                setErrors([]);
              }}
              className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleCalculate}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded cursor-pointer"
            >
              Calcular
            </button>
          </div>
        )}

        {warning && (
          <div className="mt-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700">
            ⚠️ ATENCIÓN: Hay sobrantes iguales o menores a 10 mm. Esto puede ser problemático por tolerancias de corte.
          </div>
        )}

        {result && (
          <div className="mt-4 text-lg font-semibold text-green-700">
            {result}
          </div>
        )}
      </div>
    </div>
  );
}