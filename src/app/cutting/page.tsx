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
  const [warning, setWarning] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ length: boolean; quantity: boolean }[]>([]);

  const handleNumChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      setNumCuts('');
      setCuts([]);
      setErrors([]);
      setResult(null);
      setWarning(null);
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
      setWarning(null);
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

  const applyScrap = (cut: number, scraps: number[]): boolean => {
    scraps.sort((a, b) => a - b); // Try from smallest to biggest leftover
    const index = scraps.findIndex((s) => s >= cut);
    if (index !== -1) {
      const leftover = scraps[index] - cut;
      scraps.splice(index, 1);
      if (leftover > 0) scraps.push(leftover);
      return true;
    }
    return false;
  };

  const calculateBars = (sortedCuts: Cut[]): {bars: number; scraps: number[]} => {
    const bars: number[] = [];
    const scraps: number[] = []; // acumular sobrantes explícitamente
  
    for (const cut of sortedCuts) {
      const length = cut.length!;
      const quantity = cut.quantity!;
  
      for (let i = 0; i < quantity; i++) {
        let placed = false;
  
        for (let j = 0; j < bars.length; j++) {
          if (bars[j] >= length) {
            bars[j] -= length;
            if (bars[j] > 0) scraps.push(bars[j]); // añadir sobrante
            placed = true;
            break;
          }
        }
  
        if (!placed) {
          const leftover = BAR_LENGTH - length;
          bars.push(leftover);
          if (leftover > 0) scraps.push(leftover);
        }
      }
    }
  
    return {bars: bars.length, scraps};
  };
  
  

  const handleCalculate = () => {
    const updatedErrors = cuts.map((cut) => ({
      length: cut.length === null || cut.length <= 0,
      quantity: cut.quantity === null || cut.quantity <= 0,
    }));
    setErrors(updatedErrors);
  
    if (updatedErrors.some((err) => err.length || err.quantity)) {
      setResult(null);
      setWarning(null);
      return;
    }
  
    const sortedCuts = [...cuts].sort((a, b) => (b.length ?? 0) - (a.length ?? 0));

    const {bars, scraps} = calculateBars(sortedCuts);
  
    // Warnings
    let warn: string | null = null;
    if (scraps.some((s) => s <= 10)) {
      warn = '⚠️ Hay sobrantes iguales o menores a 10 mm. Esto puede ser problemático por tolerancias de corte.';
    }
  
    const totalRequested = sortedCuts.reduce(
      (sum, cut) => sum + cut.length! * cut.quantity!,
      0
    );
    if (totalRequested % BAR_LENGTH === 0) {
      warn = '⚠️ CUIDADO: Los cortes ajustan exactamente a la longitud de la barra. Esto puede fallar por pérdidas de material al cortar.';
    }
  
    setResult(`Necesitas ${bars} barras.`);
    setWarning(warn);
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

  const parsedNumCuts = parseInt(numCuts) || 0;

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <div className="max-w-3xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Herramienta de corte</h1>
          <LogoutButton />
        </div>

        <form>
          <label htmlFor="numCuts" className="block mb-2 font-medium">
            ¿Cuántas medidas diferentes deseas ingresar?
          </label>
          <input
            id="numCuts"
            type="number"
            min={1}
            value={numCuts}
            onChange={handleNumChange}
            onKeyDown={(e) => handleEnterKey(e, false)}
            className="border rounded p-2 w-full mb-2"
          />
          {parsedNumCuts > 0 && (
            <p className="text-sm text-gray-500 mb-4">
              Consejo: introduce las medidas desde la más larga a la más corta para optimizar el uso del material. El sistema las ordenará automáticamente al calcular.
            </p>
          )}

          {cuts.map((cut, index) => {
            const isLastInput = index === cuts.length - 1;
            return (
              <div
                key={index}
                className="mb-4 border border-gray-200 p-4 rounded bg-white shadow-sm"
              >
                <h3 className="font-semibold mb-2">Medida #{index + 1}</h3>

                <label htmlFor={`length-${index}`} className="block mb-1">
                  Longitud del corte (mm):
                </label>
                <input
                  id={`length-${index}`}
                  type="number"
                  step="any"
                  value={cut.length ?? ''}
                  onChange={(e) =>
                    handleCutChange(index, 'length', parseFloat(e.target.value))
                  }
                  onKeyDown={(e) => handleEnterKey(e, false)}
                  className={`border rounded p-2 w-full mb-1 focus:outline-none focus:ring focus:ring-gray-400 ${
                    errors[index]?.length ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors[index]?.length && (
                  <p className="text-red-500 text-sm mb-2">
                    Introduce una longitud válida mayor que 0.
                  </p>
                )}

                <label htmlFor={`qty-${index}`} className="block mb-1">
                  Cantidad:
                </label>
                <input
                  id={`qty-${index}`}
                  type="number"
                  min={1}
                  value={cut.quantity ?? ''}
                  onChange={(e) =>
                    handleCutChange(index, 'quantity', parseInt(e.target.value))
                  }
                  onKeyDown={(e) => handleEnterKey(e, isLastInput)}
                  className={`border rounded p-2 w-full focus:outline-none focus:ring focus:ring-gray-400 ${
                    errors[index]?.quantity ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors[index]?.quantity && (
                  <p className="text-red-500 text-sm">
                    Introduce una cantidad válida mayor que 0.
                  </p>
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
                setWarning(null);
                setErrors([]);
              }}
              className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleCalculate}
              className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded cursor-pointer"
            >
              Calcular
            </button>
          </div>
        )}

        {warning && (
          <div className="mt-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 rounded">
            {warning}
          </div>
        )}

        {result && (
          <div className="mt-4 text-lg font-semibold text-green-700">{result}</div>
        )}
      </div>
    </div>
  );
}
