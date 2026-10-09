import { createElement, useId, useState } from 'react';
import type { MathNode, Equation } from '../lib/equations';
import { readMath, splitEquations } from '../lib/equations';

function renderMath(value: MathNode, key = 0): React.ReactNode {
  if (typeof value === 'string') return createElement('mtext', { key }, value);
  return createElement(value.tag, { key }, ...value.children.map((child, i) =>
    ['mo', 'mn'].includes(value.tag) && typeof child === 'string' ? child : renderMath(child, i)));
}
export function EquationCard({ equation }: { equation: Equation }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return <span className="equation-card">
    <span className="equation-heading">Calculation</span>
    <span className="equation-scroll" tabIndex={0} role="region" aria-label="Formula; scroll horizontally if needed">
      {createElement('math', { xmlns: 'http://www.w3.org/1998/Math/MathML', display: 'block', 'aria-label': equation.source }, renderMath(equation.expression))}
    </span>
    <button type="button" className="equation-toggle" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? 'Hide wording' : 'Read in words'}</button>
    <span id={id} className="equation-words" hidden={!expanded}>{readMath(equation.expression)}</span>
  </span>;
}
export function MathText({ text }: { text: string }) {
  return <>{splitEquations(text).map((part, i) => typeof part === 'string' ? part : <EquationCard key={i} equation={part}/>)}</>;
}
