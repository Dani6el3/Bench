import { useState } from "react";
import { dilution } from "../lib/core";
import { Sheet, Notice } from "./UI";
import { MathText } from './MathText';
export function Tools({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState(["", "", ""]);
  const [unit, setUnit] = useState("mL");
  const result = dilution(...(values.map(Number) as [number, number, number]));
  return (
    <Sheet title="Dilution calculator" onClose={onClose}>
      <p className="muted">
        Arithmetic only. Concentrations must use the same units. Final volume
        must use the selected volume unit.
      </p>
      <MathText text="C₁ × V₁ = C₂ × V₂"/>
      <MathText text="V₁ = (C₂ × V₂) ÷ C₁"/>
      <p className="small muted">C₁ = stock concentration · C₂ = target concentration · V₁ = stock volume to take · V₂ = final volume.</p>
      {[
        "Stock concentration (C₁)",
        "Target concentration (C₂)",
        "Final volume (V₂)",
      ].map((label, i) => (
        <label className="field" key={label}>
          {label}
          <input
            inputMode="decimal"
            type="number"
            min="0"
            step="any"
            value={values[i]}
            onChange={(e) =>
              setValues((v) => v.map((x, j) => (i === j ? e.target.value : x)))
            }
          />
        </label>
      ))}
      <label className="field">
        Volume unit
        <select value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option>mL</option>
          <option>µL</option>
          <option>L</option>
        </select>
      </label>
      {result ? (
        <div className="calculation-result" role="status">
          <p>
            Stock volume{" "}
            <strong className="mono">
              {Number(result.stock.toPrecision(6))} {unit}
            </strong>
          </p>
          <p>
            Diluent volume{" "}
            <strong className="mono">
              {Number(result.diluent.toPrecision(6))} {unit}
            </strong>
          </p>
        </div>
      ) : (
        values.every(Boolean) && (
          <Notice title="Check the inputs">
            Use positive values. Target concentration cannot exceed stock
            concentration.
          </Notice>
        )
      )}
      <p className="small muted">
        Assumes additive volumes. Confirm preparation chemistry and volumetric
        method in your reagent insert; this does not validate a reagent
        preparation or patient dose.
      </p>
    </Sheet>
  );
}
