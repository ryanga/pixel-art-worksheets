import { MATH_TYPES } from '../utils/mathGenerator';

export default function MathTypeSelector({ selected, onSelect }) {
  return (
    <div className="math-type-selector">
      <h2>Choose Math Type</h2>
      <div className="math-grid">
        {MATH_TYPES.map((mt) => (
          <button
            key={mt.id}
            className={`math-card ${selected === mt.id ? 'selected' : ''}`}
            onClick={() => onSelect(mt.id)}
          >
            <span className="math-emoji">{mt.emoji}</span>
            <span className="math-name">{mt.name}</span>
            <span className="math-desc">{mt.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
