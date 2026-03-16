import { useState, useCallback } from 'react';
import ImageSelector from './components/ImageSelector';
import MathTypeSelector from './components/MathTypeSelector';
import WorksheetGrid from './components/WorksheetGrid';
import ColorKey from './components/ColorKey';
import { getImageById } from './data/images';
import { generateWorksheet } from './utils/mathGenerator';
import './App.css';

export default function App() {
  const [step, setStep] = useState(1);
  const [selectedImage, setSelectedImage] = useState('lion');
  const [selectedMath, setSelectedMath] = useState('addition');
  const [worksheet, setWorksheet] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const handleGenerate = useCallback(() => {
    const image = getImageById(selectedImage);
    const ws = generateWorksheet(image.grid, selectedMath);
    setWorksheet(ws);
    setShowAnswers(false);
    setStep(3);
  }, [selectedImage, selectedMath]);

  const handleRegenerate = useCallback(() => {
    const image = getImageById(selectedImage);
    const ws = generateWorksheet(image.grid, selectedMath);
    setWorksheet(ws);
    setShowAnswers(false);
  }, [selectedImage, selectedMath]);

  const handlePrint = () => window.print();

  const usedColors = (() => {
    const image = getImageById(selectedImage);
    const set = new Set();
    image.grid.forEach((row) => row.forEach((c) => set.add(c)));
    return set;
  })();

  const imageData = getImageById(selectedImage);

  return (
    <div className="app">
      <header className="app-header no-print">
        <h1>🎨 Pixel Art Math Worksheets</h1>
        <p>Create fun coloring worksheets for kids!</p>
      </header>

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
          <ImageSelector selected={selectedImage} onSelect={setSelectedImage} />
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
                Solve each math problem, then use the <strong>Color Key</strong> below to color each box!
              </p>
            </div>

            <WorksheetGrid worksheet={worksheet} showAnswers={showAnswers} />
            <ColorKey mathType={selectedMath} usedColors={usedColors} />
          </div>
        </>
      )}
    </div>
  );
}
