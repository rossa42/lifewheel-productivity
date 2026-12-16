import type { KeyboardEvent } from 'react';
import {
  calculateAverageScore,
  DIMENSION_METADATA,
  getLifeStageProfile,
} from '../domain/engine';
import {
  type DimensionScores,
  type LifeStageId,
  WHEEL_DIMENSIONS,
  type WheelDimension,
} from '../domain/types';

interface WheelOfLifeSVGProps {
  readonly scores: DimensionScores;
  readonly lifeStage: LifeStageId;
  readonly selectedDimension: WheelDimension | null;
  readonly onSelectDimension: (dimension: WheelDimension | null) => void;
}

const VIEW_SIZE = 500;
const CENTER = VIEW_SIZE / 2;
const MAX_RADIUS = 162;
const LABEL_RADIUS = 198;
const GRID_LEVELS = [25, 50, 75, 100] as const;
const SECTOR_COUNT = WHEEL_DIMENSIONS.length;
const SECTOR_ANGLE_DEG = 360 / SECTOR_COUNT;
const HALF_SECTOR_DEG = SECTOR_ANGLE_DEG / 2;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polarToCartesian(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = degToRad(angleDeg);
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

function describeWedgePath(radius: number, startAngleDeg: number, endAngleDeg: number): string {
  if (radius <= 0) {
    return '';
  }
  const start = polarToCartesian(radius, startAngleDeg);
  const end = polarToCartesian(radius, endAngleDeg);
  const largeArcFlag = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
  return [
    `M ${CENTER.toFixed(2)} ${CENTER.toFixed(2)}`,
    `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
    `A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function getLabelAnchor(angleDeg: number): 'start' | 'middle' | 'end' {
  const cos = Math.cos(degToRad(angleDeg));
  if (cos > 0.25) return 'start';
  if (cos < -0.25) return 'end';
  return 'middle';
}

export function WheelOfLifeSVG({
  scores,
  lifeStage,
  selectedDimension,
  onSelectDimension,
}: WheelOfLifeSVGProps) {
  const profile = getLifeStageProfile(lifeStage);
  const avgScore = calculateAverageScore(scores);
  const focusSet = new Set<WheelDimension>(profile.focusAreas);

  const targetPoints = WHEEL_DIMENSIONS.map((dim, index) => {
    const midAngle = -90 + index * SECTOR_ANGLE_DEG;
    const targetRadius = (profile.targetScores[dim] / 100) * MAX_RADIUS;
    return polarToCartesian(targetRadius, midAngle);
  });

  const targetPolygonPoints = targetPoints
    .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
    .join(' ');

  const handleToggleDimension = (dim: WheelDimension) => {
    onSelectDimension(selectedDimension === dim ? null : dim);
  };

  const handleSectorKeyDown = (event: KeyboardEvent<SVGGElement>, dim: WheelDimension) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggleDimension(dim);
    }
  };

  return (
    <section className="card wheel-card" aria-labelledby="wheel-heading">
      <div className="card-header">
        <div>
          <h2 id="wheel-heading" className="card-title">
            Wheel of Life
          </h2>
          <p className="card-subtitle">
            Click or tap any sector to filter quests. Avg balance:{' '}
            <strong>{avgScore}/100</strong>
          </p>
        </div>
        {selectedDimension && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onSelectDimension(null)}
          >
            Show all
          </button>
        )}
      </div>

      <div className="wheel-svg-wrapper">
        <svg
          viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
          className="wheel-svg"
          role="img"
          aria-label={`8-area Wheel of Life chart for ${profile.label} stage`}
        >
          {/* Base circular background */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={MAX_RADIUS}
            className="wheel-bg-circle"
          />

          {/* Concentric scale rings */}
          {GRID_LEVELS.map((level) => {
            const r = (level / 100) * MAX_RADIUS;
            return (
              <g key={level}>
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={r}
                  className={level === 100 ? 'wheel-ring wheel-ring-outer' : 'wheel-ring'}
                />
                <text
                  x={CENTER + 4}
                  y={CENTER - r + 12}
                  className="wheel-scale-label"
                >
                  {level}
                </text>
              </g>
            );
          })}

          {/* Interactive sectors */}
          {WHEEL_DIMENSIONS.map((dim, index) => {
            const meta = DIMENSION_METADATA[dim];
            const score = scores[dim];
            const target = profile.targetScores[dim];
            const midAngle = -90 + index * SECTOR_ANGLE_DEG;
            const startAngle = midAngle - HALF_SECTOR_DEG;
            const endAngle = midAngle + HALF_SECTOR_DEG;

            const hitWedgePath = describeWedgePath(MAX_RADIUS, startAngle, endAngle);
            const scoreRadius = (score / 100) * MAX_RADIUS;
            const scoreWedgePath = describeWedgePath(scoreRadius, startAngle, endAngle);

            const isSelected = selectedDimension === dim;
            const isDimmed = selectedDimension !== null && !isSelected;
            const isFocus = focusSet.has(dim);

            const labelPos = polarToCartesian(LABEL_RADIUS, midAngle);
            const textAnchor = getLabelAnchor(midAngle);

            return (
              <g
                key={dim}
                className={`wheel-sector ${isSelected ? 'is-selected' : ''} ${
                  isDimmed ? 'is-dimmed' : ''
                }`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${dim}: ${score} out of 100, target ${target}. ${
                  isSelected ? 'Selected. Activate to clear filter.' : 'Activate to filter quests.'
                }`}
                onClick={() => handleToggleDimension(dim)}
                onKeyDown={(e) => handleSectorKeyDown(e, dim)}
              >
                {/* Full clickable wedge backdrop */}
                <path
                  d={hitWedgePath}
                  className="wheel-hit-wedge"
                  fill={isSelected ? meta.color : 'transparent'}
                  fillOpacity={isSelected ? 0.12 : 0}
                />

                {/* Filled score wedge */}
                {scoreWedgePath && (
                  <path
                    d={scoreWedgePath}
                    className="wheel-score-wedge"
                    fill={meta.color}
                    fillOpacity={isSelected ? 0.88 : 0.68}
                    stroke={meta.color}
                    strokeWidth={isSelected ? 2.5 : 1.25}
                  />
                )}

                {/* Selection highlight border */}
                {isSelected && (
                  <path
                    d={hitWedgePath}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth={2.5}
                    className="wheel-selection-outline"
                  />
                )}

                {/* Outer sector label */}
                <text
                  x={labelPos.x}
                  y={labelPos.y - 4}
                  textAnchor={textAnchor}
                  className={`wheel-dim-label ${isSelected ? 'is-selected' : ''}`}
                >
                  {isFocus ? `★ ${meta.shortLabel}` : meta.shortLabel}
                </text>
                <text
                  x={labelPos.x}
                  y={labelPos.y + 12}
                  textAnchor={textAnchor}
                  className="wheel-dim-score"
                >
                  {score} / {target}
                </text>
              </g>
            );
          })}

          {/* Sector boundary spokes */}
          {WHEEL_DIMENSIONS.map((dim, index) => {
            const boundaryAngle = -90 + index * SECTOR_ANGLE_DEG - HALF_SECTOR_DEG;
            const outer = polarToCartesian(MAX_RADIUS, boundaryAngle);
            return (
              <line
                key={`spoke-${dim}`}
                x1={CENTER}
                y1={CENTER}
                x2={outer.x}
                y2={outer.y}
                className="wheel-spoke"
              />
            );
          })}

          {/* Dashed Life Stage target polygon overlay */}
          <g className="wheel-target-layer" aria-hidden="true">
            <polygon
              points={targetPolygonPoints}
              className="wheel-target-polygon"
            />
            {targetPoints.map((pt, index) => (
              <circle
                key={`target-dot-${WHEEL_DIMENSIONS[index]}`}
                cx={pt.x}
                cy={pt.y}
                r={3.5}
                className="wheel-target-dot"
              />
            ))}
          </g>

          {/* Center hub */}
          <circle cx={CENTER} cy={CENTER} r={22} className="wheel-center-hub" />
          <text x={CENTER} y={CENTER - 2} textAnchor="middle" className="wheel-center-value">
            {avgScore}
          </text>
          <text x={CENTER} y={CENTER + 11} textAnchor="middle" className="wheel-center-caption">
            AVG
          </text>
        </svg>
      </div>

      <div className="wheel-legend" aria-label="Chart legend">
        <span className="legend-item">
          <span className="legend-swatch legend-swatch-filled" aria-hidden="true" />
          Current score (0–100)
        </span>
        <span className="legend-item">
          <span className="legend-swatch legend-swatch-target" aria-hidden="true" />
          {profile.label} target
        </span>
        <span className="legend-item">
          <span className="legend-star" aria-hidden="true">
            ★
          </span>
          Focus area
        </span>
      </div>

      {/* Compact dimension score grid for quick glance & keyboard/mobile access */}
      <div className="dimension-grid" role="list" aria-label="Dimension scores">
        {WHEEL_DIMENSIONS.map((dim) => {
          const meta = DIMENSION_METADATA[dim];
          const score = scores[dim];
          const target = profile.targetScores[dim];
          const gap = score - target;
          const isSelected = selectedDimension === dim;

          return (
            <button
              key={dim}
              type="button"
              role="listitem"
              className={`dimension-tile ${isSelected ? 'is-selected' : ''}`}
              onClick={() => handleToggleDimension(dim)}
              aria-pressed={isSelected}
            >
              <span className="dimension-tile-top">
                <span
                  className="dimension-dot"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span className="dimension-tile-name">{dim}</span>
              </span>
              <span className="dimension-tile-bottom">
                <strong>{score}</strong>
                <span className={`dimension-gap ${gap >= 0 ? 'is-met' : 'is-below'}`}>
                  {gap >= 0 ? `+${gap}` : gap} vs {target}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
