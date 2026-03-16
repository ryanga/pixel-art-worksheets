import { COLORS } from '../data/colors';

export default function ColorKey({ mathType, usedColors }) {
  // Filter to only colors actually used in this image (excluding background 10 for some modes)
  const usedEntries = Object.entries(COLORS)
    .filter(([idx]) => usedColors.has(Number(idx)))
    .map(([idx, color]) => ({ idx: Number(idx), ...color }));

  if (mathType === 'evenodd') {
    const oddColors = usedEntries.filter((e) => e.idx % 2 !== 0);
    const evenColors = usedEntries.filter((e) => e.idx % 2 === 0);

    return (
      <div className="color-key">
        <h3>Color Key</h3>
        <p className="key-instructions">Look at your number. Is it even or odd? Then pick that color!</p>
        <div className="key-entries">
          {oddColors.length > 0 && (
            <div className="key-entry key-entry-wide">
              <span className="key-label"><strong>ODD</strong> (1,3,5,7…)</span>
              <div className="key-swatches">
                {oddColors.map((c) => (
                  <span key={c.idx} className="key-swatch-labeled">
                    <span className="key-swatch" style={{ background: c.hex }} />
                    <span className="key-name">{c.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
          {evenColors.length > 0 && (
            <div className="key-entry key-entry-wide">
              <span className="key-label"><strong>EVEN</strong> (2,4,6,8…)</span>
              <div className="key-swatches">
                {evenColors.map((c) => (
                  <span key={c.idx} className="key-swatch-labeled">
                    <span className="key-swatch" style={{ background: c.hex }} />
                    <span className="key-name">{c.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="color-key">
      <h3>Color Key</h3>
      <p className="key-instructions">Solve the problem, then find that number below to get your color!</p>
      <div className="key-entries">
        {usedEntries.map(({ idx, name, hex }) => (
          <div key={idx} className="key-entry">
            <span className="key-number">{idx}</span>
            <span className="key-swatch" style={{ background: hex }} />
            <span className="key-name">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
