// src/components/EditImagesTab.jsx
import { useState, useCallback, useRef } from 'react';
import PixelEditor from './PixelEditor';
import { blankGrid } from '../utils/blankGrid';
import { COLORS } from '../data/colors';

const MAX_IMAGES = 50;

export default function EditImagesTab({ customImages, onAdd, onDelete, onReset }) {
  const [activeColor, setActiveColor] = useState(1);
  const [grid, setGrid] = useState(() => blankGrid());
  const [name, setName] = useState('');
  const nameRef = useRef(null);

  const atLimit = customImages.length >= MAX_IMAGES;

  const handleSave = () => {
    if (!name.trim() || atLimit) return;
    onAdd({ name: name.trim(), grid });
    setGrid(blankGrid());
    setName('');
    nameRef.current?.focus();
  };

  const handleDelete = (img) => {
    if (window.confirm(`Delete "${img.name}"? This cannot be undone.`)) {
      onDelete(img.id);
    }
  };

  const handleReset = () => {
    if (
      window.confirm('Remove all your custom images and go back to the defaults?')
    ) {
      onReset();
    }
  };

  const handleGridChange = useCallback((newGrid) => setGrid(newGrid), []);

  return (
    <div className="edit-images-tab">
      {/* Saved custom images list */}
      <section className="custom-image-list">
        <h2>My Custom Images</h2>
        {customImages.length === 0 ? (
          <p className="empty-state">No custom images yet — create one below!</p>
        ) : (
          <ul className="custom-list">
            {customImages.map((img) => (
              <li key={img.id} className="custom-list-item">
                <span className="custom-list-name">{img.name}</span>
                <button
                  className="btn-icon-delete"
                  onClick={() => handleDelete(img)}
                  aria-label={`Delete ${img.name}`}
                >
                  🗑
                </button>
              </li>
            ))}
          </ul>
        )}
        {customImages.length > 0 && (
          <button className="btn-reset-danger" onClick={handleReset}>
            Reset to defaults
          </button>
        )}
      </section>

      {/* New image form */}
      <section className="new-image-form">
        <h2>Create New Image</h2>

        {/* Toolbar: colors + eraser + name + save */}
        <div className="editor-toolbar">
          <div className="color-strip">
            {Object.entries(COLORS).map(([idx, color]) => (
              <button
                key={idx}
                className={`color-swatch${activeColor === Number(idx) ? ' active' : ''}`}
                style={{ background: color.hex }}
                title={color.name}
                aria-label={color.name}
                onClick={() => setActiveColor(Number(idx))}
              />
            ))}
            <button
              className={`eraser-btn${activeColor === 10 ? ' active' : ''}`}
              title="Eraser (White)"
              aria-label="Eraser"
              onClick={() => setActiveColor(10)}
            >
              🧹
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-name-row">
            <input
              ref={nameRef}
              type="text"
              className="name-input"
              maxLength={40}
              placeholder="Image name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
            />
            <button
              className="btn-save"
              onClick={handleSave}
              disabled={!name.trim() || atLimit}
            >
              💾 Save
            </button>
          </div>
        </div>

        {atLimit && (
          <p className="limit-message">
            Maximum of 50 custom images reached. Delete one to add more.
          </p>
        )}

        <PixelEditor
          grid={grid}
          onChange={handleGridChange}
          activeColor={activeColor}
        />
      </section>
    </div>
  );
}
