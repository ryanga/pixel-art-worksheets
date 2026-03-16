import { IMAGES } from '../data/images';
import { COLORS } from '../data/colors';

// Render a tiny 20x20 preview using a canvas-like div grid (scaled down)
function MiniPreview({ image }) {
  const size = 4; // px per cell
  return (
    <div
      className="mini-preview"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(20, ${size}px)`,
        width: 20 * size,
        height: 20 * size,
        border: '1px solid #ccc',
      }}
    >
      {image.grid.flat().map((colorIdx, i) => (
        <div key={i} style={{ background: COLORS[colorIdx]?.hex || '#fff', width: size, height: size }} />
      ))}
    </div>
  );
}

export default function ImageSelector({ selected, onSelect }) {
  return (
    <div className="image-selector">
      <h2>Choose a Picture</h2>
      <div className="image-grid">
        {IMAGES.map((img) => (
          <button
            key={img.id}
            className={`image-card ${selected === img.id ? 'selected' : ''}`}
            onClick={() => onSelect(img.id)}
          >
            <MiniPreview image={img} />
            <span className="image-name">
              {img.emoji} {img.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
