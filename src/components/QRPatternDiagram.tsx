import React, { useMemo } from 'react';
import { QRPatternType } from '../types';
import { renderQRPatternSvg } from '../utils/qrPatternRenderer';

interface QRPatternDiagramProps {
  patternType: QRPatternType;
  nodes: Record<string, number | string>;
  missingKey?: string;
  customSvg?: string;
  width?: number;
  height?: number;
  className?: string;
  label?: string;
}

export const QRPatternDiagram: React.FC<QRPatternDiagramProps> = ({
  patternType,
  nodes,
  missingKey,
  customSvg,
  width = 200,
  height = 180,
  className = '',
  label,
}) => {
  const svgMarkup = useMemo(() => {
    return renderQRPatternSvg(
      patternType,
      nodes,
      missingKey,
      customSvg,
      width,
      height
    );
  }, [patternType, nodes, missingKey, customSvg, width, height]);

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {label && (
        <span className="text-xs font-semibold text-slate-700 mb-1 tracking-wide">
          {label}
        </span>
      )}
      <div
        className="relative bg-white rounded-xl p-1.5 border border-slate-200/80 shadow-xs flex items-center justify-center transition-transform hover:scale-[1.02]"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />
    </div>
  );
};
