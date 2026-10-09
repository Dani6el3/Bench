// Presentation-only transcriptions of exact phrases in the supplied manuals.
// Never infer an equation from prose, change clinical constants, or evaluate input.
export type MathNode = string | { tag: 'mrow' | 'mfrac' | 'msup' | 'msub' | 'msqrt' | 'mo' | 'mn'; children: MathNode[] };
const node = (tag: Exclude<MathNode, string>['tag'], ...children: MathNode[]): MathNode => ({ tag, children });
export const row = (...children: MathNode[]) => node('mrow', ...children);
export const op = (s: string) => node('mo', s);
export const fraction = (a: MathNode, b: MathNode) => node('mfrac', a, b);
const power = (a: MathNode, b: MathNode) => node('msup', a, b);
const sub = (a: string, b: string) => node('msub', a, b);
const times = (...args: MathNode[]) => row(...args.flatMap((a, i) => i ? [op('×'), a] : [a]));
const plus = (a: MathNode, b: MathNode) => row(a, op('+'), b);
const minus = (a: MathNode, b: MathNode) => row(a, op('−'), b);
const brackets = (a: MathNode) => row(op('('), a, op(')'));
export type Equation = { source: string; expression: MathNode };
export function readMath(value: MathNode): string {
  if (typeof value === 'string') return value;
  const parts = value.children.map(readMath);
  if (value.tag === 'mfrac') return `(${parts[0]}) divided by (${parts[1]})`;
  if (value.tag === 'msup') return `(${parts[0]}) raised to (${parts[1]})`;
  if (value.tag === 'msub') return parts.join('');
  if (value.tag === 'msqrt') return `square root of (${parts.join(' ')})`;
  if (value.tag === 'mo') return ({'=':'equals','×':'multiplied by','−':'minus','+':'plus'} as Record<string,string>)[parts[0]] || parts[0];
  return parts.join(' ');
}
const equation = (source: string, left: MathNode, right: MathNode): Equation => ({ source, expression: row(left, op('='), right) });
export const equations: Equation[] = [
  equation('C₁ × V₁ = C₂ × V₂', times(sub('C','1'),sub('V','1')), times(sub('C','2'),sub('V','2'))),
  equation('V₁ = (C₂ × V₂) ÷ C₁', sub('V','1'), fraction(times(sub('C','2'),sub('V','2')),sub('C','1'))),
  equation('RCF = 1.118 × 10⁻⁵ × r × RPM²', 'RCF', times('1.118',power('10','−5'),'r',power('RPM','2'))),
  equation('RCF = 1.118 × 10^−5 × rotor radius in cm × RPM²', 'RCF', times('1.118',power('10','−5'),'rotor radius (cm)',power('RPM','2'))),
  equation('Absolute cell count = total white cell count × differential percentage ÷ 100', 'Absolute cell count', fraction(times('Total WBC','Differential %'),'100')),
  equation('corrected WBC = measured WBC ×100 ÷ (100 + nucleated red cells per 100 WBC)', 'Corrected WBC', fraction(times('Measured WBC','100'),plus('100','Nucleated red cells per 100 WBC'))),
  equation('Count per µL = cells counted × dilution factor ÷ counted volume in µL', 'Count / µL', fraction(times('Cells counted','Dilution factor'),'Counted volume (µL)')),
  equation('Chamber volume = counted area in mm² × depth in mm', 'Chamber volume', times(row('Counted area (',power('mm','2'),')'),'Depth (mm)')),
  equation('MCV in fL = Hct ×10 ÷ RBC', 'MCV (fL)', fraction(times('Hct','10'),'RBC')),
  equation('MCH in pg = Hb ×10 ÷ RBC', 'MCH (pg)', fraction(times('Hb','10'),'RBC')),
  equation('MCHC in g/dL = Hb ×100 ÷ Hct', 'MCHC (g/dL)', fraction(times('Hb','100'),'Hct')),
  equation('Reticulocyte percent = reticulocytes ÷ red cells counted ×100', 'Reticulocyte %', times(fraction('Reticulocytes','Red cells counted'),'100')),
  equation('Absolute reticulocytes = RBC concentration × reticulocyte fraction', 'Absolute reticulocytes', times('RBC concentration','Reticulocyte fraction')),
  equation('Corrected reticulocyte percent = observed percent × patient Hct ÷ the selected comparison Hct', 'Corrected reticulocyte %', fraction(times('Observed %','Patient Hct'),'Selected comparison Hct')),
  equation('INR = (patient PT ÷ mean normal PT)^ISI', 'INR', power(brackets(fraction('Patient PT','Mean normal PT')),'ISI')),
  equation('CFU/mL = colony count ÷ inoculated volume in mL', 'CFU/mL', fraction('Colony count','Inoculated volume (mL)')),
  equation('Parasites/µL = parasites counted × WBC/µL ÷ WBC counted', 'Parasites/µL', fraction(times('Parasites counted','WBC/µL'),'WBC counted')),
  equation('Percentage parasitaemia = infected red cells ÷ red cells examined × 100', 'Parasitaemia (%)', times(fraction('Infected red cells','Red cells examined'),'100')),
  equation('concentration = (blank-corrected sample absorbance ÷ blank-corrected standard absorbance) × standard concentration × any applicable dilution factor', 'Concentration', times(fraction('Blank-corrected sample absorbance','Blank-corrected standard absorbance'),'Standard concentration','Applicable dilution factor')),
  equation('Mean = sum of measurements ÷ number of measurements', 'Mean', fraction('Sum of measurements','Number of measurements')),
  equation('Sample SD = square root of [sum of squared deviations from the mean ÷ (n − 1)]', 'Sample SD', node('msqrt',fraction('Sum of squared deviations from mean',minus('n','1')))),
  equation('CV% = SD ÷ mean × 100', 'CV (%)', times(fraction('SD','Mean'),'100')),
  equation('Bias% = (measured mean − target) ÷ target × 100', 'Bias (%)', times(fraction(minus('Measured mean','Target'),'Target'),'100')),
  equation('NGSP% = 0.09148 × IFCC mmol/mol + 2.152', 'NGSP (%)', plus(times('0.09148','IFCC (mmol/mol)'),'2.152')),
  equation('Urine ACR = urine albumin ÷ urine creatinine', 'Urine ACR', fraction('Urine albumin','Urine creatinine')),
  equation('Clearance mL/min = urine creatinine × urine flow mL/min ÷ plasma creatinine', 'Clearance (mL/min)', fraction(times('Urine creatinine','Urine flow (mL/min)'),'Plasma creatinine')),
  equation('Urine flow = collected volume ÷ collection duration in minutes', 'Urine flow', fraction('Collected volume','Collection duration (min)')),
  equation('Anion gap = Na − (Cl + HCO3)', 'Anion gap', minus('Na',brackets(plus('Cl',sub('HCO','3'))))),
  equation('Calculated globulin = total protein − albumin', 'Calculated globulin', minus('Total protein','Albumin')),
  equation('A/G ratio = albumin ÷ calculated globulin', 'A/G ratio', fraction('Albumin','Calculated globulin')),
  equation('LDL = total cholesterol − HDL − triglycerides/5', 'LDL', minus(minus('Total cholesterol','HDL'),fraction('Triglycerides','5'))),
  equation('triglycerides/2.2', 'Triglyceride term (mmol/L)', fraction('Triglycerides','2.2')),
  equation('Non-HDL = total cholesterol − HDL = 4.0 mmol/L', 'Non-HDL', row(minus('Total cholesterol','HDL'),op('='),'4.0 mmol/L')),
  equation('Sensitivity = true positives ÷ (true positives + false negatives)', 'Sensitivity', fraction('True positives',plus('True positives','False negatives'))),
  equation('Specificity = true negatives ÷ (true negatives + false positives)', 'Specificity', fraction('True negatives',plus('True negatives','False positives'))),
  equation('PPV = true positives ÷ all positive test results', 'PPV', fraction('True positives','All positive test results')),
  equation('NPV = true negatives ÷ all negative test results', 'NPV', fraction('True negatives','All negative test results')),
  equation('E = 10^(−1/m) − 1', 'E', minus(power('10',fraction('−1','m')),'1')),
];

/** Split exact, reviewed phrases only; all surrounding prose and unknown formulas survive. */
export function splitEquations(text: string): (string | Equation)[] {
  const parts: (string | Equation)[] = [];
  let rest = text;
  while (rest) {
    let first: Equation | undefined;
    let at = rest.length;
    for (const entry of equations) {
      const i = rest.indexOf(entry.source);
      if (i >= 0 && (i < at || (i === at && entry.source.length > (first?.source.length || 0)))) { first = entry; at = i; }
    }
    if (!first) { parts.push(rest); break; }
    if (at) parts.push(rest.slice(0, at));
    parts.push(first);
    rest = rest.slice(at + first.source.length);
  }
  return parts;
}
