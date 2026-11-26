import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathFormulaProps {
  math: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({ math, display = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
      });
    } catch (e) {
      return math;
    }
  }, [math, display]);

  return (
    <span
      className={`inline-block text-[#EBE3D5] ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
