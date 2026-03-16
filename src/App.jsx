// src/App.jsx
import { useState, useCallback, useEffect } from 'react';
import ImageSelector from './components/ImageSelector';
import MathTypeSelector from './components/MathTypeSelector';
import WorksheetGrid from './components/WorksheetGrid';
import ColorKey from './components/ColorKey';
import EditImagesTab from './components/EditImagesTab';
import { IMAGES } from './data/images';
import { generateWorksheet } from './utils/mathGenerator';
import useCustomImages from './hooks/useCustomImages';
import './App.css';

export default function App() {
  const [tab, setTab] = useState('worksheet');
  const [step, setStep] = useState(1);
  const [selectedImage, setSelectedImage] = useState('lion');
  const [selectedMath, setSelectedMath] = useState('addition');
  const [worksheet, setWorksheet] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const { customImages, addImage, deleteImage, resetImages } = useCustomImages();

  const allImages = [...IMAGES, ...customImages];

  // findImage searches allImages; falls back to IMAGES[0] if id not found.
  // Note: NOT wrapped in useCallback — allImages is a new array each render
  // (derived from customImages state), so useCallback would provide no benefit.
  const findImage = (id) => allImages.find((img) => img.id === id) ?? IMAGES[0];

  // If the selected image was a custom image that got deleted, reset to default
  useEffect(() => {
    if (!allImages.find((img) => img.id === selectedImage)) {
      setSelectedImage(IMAGES[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // selectedImage intentionally excluded — effect is a deletion guard, not a sync
  }, [customImages]);

  const handleGenerate = useCallback(() => {
    const image = allImages.find((img) => img.id === selectedImage) ?? IMAGES[0];
    const ws = generateWorksheet(image.grid, selectedMath);
    setWorksheet(ws);
    setShowAnswers(false);
    setStep(3);
  }, [selectedImage, selectedMath, allImages]);

  const handleRegenerate = useCallback(() => {
    const image = allImages.find((img) => img.id === selectedImage) ?? IMAGES[0];
    const ws = generateWorksheet(image.grid, selectedMath);
    setWorksheet(ws);
    setShowAnswers(false);
  }, [selectedImage, selectedMath, allImages]);

  const handlePrint = () => window.print();

  const usedColors = (() => {
    const image = findImage(selectedImage);
    const set = new Set();
    image.grid.forEach((row) => row.forEach((c) => set.add(c)));
    return set;
  })();

  const imageData = findImage(selectedImage);

  return (
    <div className="app">
      <header className="app-header no-print">
        <h1>🎨 Pixel Art Math Worksheets</h1>
        <p>Create fun coloring worksheets for kids!</p>
      </header>

      {/* Tab bar — hidden on print */}
      <div className="tab-bar no-print">
        <button
          className={`tab-btn${tab === 'worksheet' ? ' active' : ''}`}
          onClick={() => setTab('worksheet')}
        >
          Make Worksheet
        </button>
        <button
          className={`tab-btn${tab === 'editor' ? ' active' : ''}`}
          onClick={() => setTab('editor')}
        >
          Edit Images
        </button>
      </div>

      {/* ── EDIT IMAGES TAB ── */}
      {tab === 'editor' && (
        <main className="no-print">
          <EditImagesTab
            customImages={customImages}
            onAdd={addImage}
            onDelete={deleteImage}
            onReset={resetImages}
          />
        </main>
      )}

      {/* ── MAKE WORKSHEET TAB ── */}
      {tab === 'worksheet' && (
        <>
          {step < 3 && (
            <div className="steps no-print">
              <div className={`step ${step >= 1 ? 'active' : ''}`}>
                <span className="step-num">1</span> Pick a Picture
              </div>
              <div className="step-arrow">→</div>
              <div className={`step ${step >= 2 ? 'active' : ''}`}>
                <span className="step-num">2</span> Choose Math
              </div>
              <div className="step-arrow">→</div>
              <div className={`step ${step >= 3 ? 'active' : ''}`}>
                <span className="step-num">3</span> Print!
              </div>
            </div>
          )}

          {step < 3 && (
            <main className="setup-screen no-print">
              <ImageSelector
                images={allImages}
                selected={selectedImage}
                onSelect={setSelectedImage}
              />
              <MathTypeSelector selected={selectedMath} onSelect={setSelectedMath} />
              <div className="generate-bar">
                <button className="btn-generate" onClick={handleGenerate}>
                  Generate Worksheet ✨
                </button>
              </div>
            </main>
          )}

          {step === 3 && worksheet && (
            <>
              <div className="print-controls no-print">
                <button className="btn-back" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button className="btn-secondary" onClick={handleRegenerate}>
                  🔄 Regenerate Problems
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => setShowAnswers((v) => !v)}
                >
                  {showAnswers ? '🙈 Hide' : '👁 Show'} Answer Key
                </button>
                <button className="btn-primary" onClick={handlePrint}>
                  🖨️ Print / Save as PDF
                </button>
              </div>

              <div className="worksheet print-area">
                <div className="worksheet-header">
                  <h2>
                    {imageData.emoji} {imageData.name} Pixel Art
                  </h2>
                  <div className="worksheet-meta">
                    <span>Name: ____________________________</span>
                    <span>Date: _______________</span>
                  </div>
                  <p className="worksheet-instructions">
                    Solve each math problem, then use the{' '}
                    <strong>Color Key</strong> below to color each box!
                  </p>
                </div>

                <WorksheetGrid worksheet={worksheet} showAnswers={showAnswers} />
                <ColorKey mathType={selectedMath} usedColors={usedColors} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
