import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Puzzle, Direction } from '../types';

export const exportPuzzleToPDF = async (puzzle: Puzzle) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  doc.setFontSize(16);
  doc.text(`${puzzle.title}`, 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.text(`Size: ${puzzle.width}x${puzzle.height} | Difficulty: ${puzzle.difficulty || 'Unknown'}`, 20, yPosition);
  yPosition += 10;

  const cellSize = 20;
  const maxGridWidth = pageWidth - 40;
  const gridWidth = puzzle.width * cellSize;
  const scale = gridWidth > maxGridWidth ? maxGridWidth / gridWidth : 1;
  const scaledCellSize = cellSize * scale;

  doc.setDrawColor(200);
  for (let y = 0; y <= puzzle.height; y++) {
    doc.line(20, yPosition + y * scaledCellSize, 20 + puzzle.width * scaledCellSize, yPosition + y * scaledCellSize);
  }
  for (let x = 0; x <= puzzle.width; x++) {
    doc.line(20 + x * scaledCellSize, yPosition, 20 + x * scaledCellSize, yPosition + puzzle.height * scaledCellSize);
  }

  doc.setFontSize(8);
  for (const word of puzzle.placedWords) {
    const cellX = 20 + word.x * scaledCellSize;
    const cellY = yPosition + word.y * scaledCellSize;
    doc.text(`${word.number}`, cellX + 1, cellY + 4);
  }

  yPosition += puzzle.height * scaledCellSize + 15;

  if (yPosition + 40 > pageHeight) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setFontSize(12);
  doc.text('Clues', 20, yPosition);
  yPosition += 8;

  doc.setFontSize(10);
  const across = puzzle.placedWords.filter(w => w.direction === Direction.HORIZONTAL);
  const down = puzzle.placedWords.filter(w => w.direction === Direction.VERTICAL);

  doc.text('ACROSS:', 20, yPosition);
  yPosition += 6;
  doc.setFontSize(9);
  across.forEach(w => {
    const clueText = `${w.number}. ${w.clue} (${w.word.length})`;
    yPosition += 5;
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
    }
    doc.text(clueText, 25, yPosition, { maxWidth: pageWidth - 50 });
  });

  yPosition += 10;
  if (yPosition > pageHeight - 30) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setFontSize(10);
  doc.text('DOWN:', 20, yPosition);
  yPosition += 6;
  doc.setFontSize(9);
  down.forEach(w => {
    const clueText = `${w.number}. ${w.clue} (${w.word.length})`;
    yPosition += 5;
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
    }
    doc.text(clueText, 25, yPosition, { maxWidth: pageWidth - 50 });
  });

  doc.save(`${puzzle.title}.pdf`);
};
