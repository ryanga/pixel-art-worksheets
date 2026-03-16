import { COLORS } from '../data/colors';

export default function WorksheetGrid({ worksheet, showAnswers }) {
  if (!worksheet) return null;

  return (
    <div className="worksheet-grid-wrapper">
      <table className="worksheet-grid">
        <tbody>
          {worksheet.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="grid-cell"
                  style={showAnswers ? { backgroundColor: COLORS[cell.colorIndex]?.hex || '#fff' } : {}}
                >
                  <span className="cell-label">{cell.display}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
