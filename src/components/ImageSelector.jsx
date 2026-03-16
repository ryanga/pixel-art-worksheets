// src/components/ImageSelector.jsx
import { COLORS } from '../data/colors';

function MiniPreview({ image }) {
  const size = 4;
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
        <div
          key={i}
          style={{ background: COLORS[colorIdx]?.hex || '#fff', width: size, height: size }}
        />
      ))}
    </div>
  );
}

export default function ImageSelector({ images, selected, onSelect }) {
  const builtIns = images.filter((img) => !img.id.startsWith('custom-'));
  const custom = images.filter((img) => img.id.startsWith('custom-'));

  function ImageCard({ img }) {
    return (
      <button
        key={img.id}
        className={`image-card ${selected === img.id ? 'selected' : ''}`}
        onClick={() => onSelect(img.id)}
      >
        <MiniPreview image={img} />
        <span className="image-name">
          {img.emoji ? `${img.emoji} ` : ''}{img.name}
        </span>
      </button>
    );
  }

  return (
    <div className="image-selector">
      <h2>Choose a Picture</h2>
      <div className="image-grid">
        {builtIns.map((img) => (
          <ImageCard key={img.id} img={img} />
        ))}
      </div>
      {custom.length > 0 && (
        <>
          <p className="my-images-label">My Images</p>
          <div className="image-grid">
            {custom.map((img) => (
              <ImageCard key={img.id} img={img} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
