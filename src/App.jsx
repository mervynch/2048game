import React, { useEffect, useState } from "react";
import "./index.css";

// === Helper functions ===
const generateEmptyBoard = (size) =>
  Array.from({ length: size }, () => Array(size).fill(0));

const getRandomEmptyCell = (board) => {
  const emptyCells = [];
  board.forEach((row, i) =>
    row.forEach((cell, j) => {
      if (cell === 0) emptyCells.push([i, j]);
    })
  );
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
};

const addRandomTile = (board) => {
  const newBoard = board.map((row) => [...row]);
  const cell = getRandomEmptyCell(newBoard);
  if (cell) {
    const [i, j] = cell;
    newBoard[i][j] = Math.random() < 0.9 ? 2 : 4;
  }
  return newBoard;
};

const moveLeft = (board) => {
  let moved = false;
  const newBoard = board.map((row) => {
    const filtered = row.filter((val) => val !== 0);
    for (let i = 0; i < filtered.length - 1; i++) {
      if (filtered[i] === filtered[i + 1]) {
        filtered[i] *= 2;
        filtered[i + 1] = 0;
        moved = true;
      }
    }
    const merged = filtered.filter((val) => val !== 0);
    if (merged.length !== row.length) moved = true;
    return [...merged, ...Array(board.length - merged.length).fill(0)];
  });
  return [newBoard, moved];
};

const rotateBoard = (board) => {
  const size = board.length;
  const rotated = Array.from({ length: size }, () => Array(size).fill(0));
  for (let i = 0; i < size; i++)
    for (let j = 0; j < size; j++) rotated[j][size - 1 - i] = board[i][j];
  return rotated;
};

const move = (board, direction) => {
  let newBoard = board;
  for (let i = 0; i < direction; i++) newBoard = rotateBoard(newBoard);
  const [movedBoard, moved] = moveLeft(newBoard);
  newBoard = movedBoard;
  for (let i = 0; i < (4 - direction) % 4; i++) newBoard = rotateBoard(newBoard);
  return [newBoard, moved];
};

// === Main App Component ===
export default function App() {
  const [size, setSize] = useState(4);
  const [board, setBoard] = useState(generateEmptyBoard(4));
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("playing"); // playing | win | over

  const restartGame = () => {
    let newBoard = generateEmptyBoard(size);
    newBoard = addRandomTile(addRandomTile(newBoard));
    setBoard(newBoard);
    setScore(0);
    setStatus("playing");
  };

  useEffect(() => {
    restartGame();
  }, [size]);

  const handleKeyDown = (e) => {
    if (status !== "playing") return;
    const directions = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 };
    const direction = directions[e.key];
    if (direction === undefined) return;

    e.preventDefault();

    const [newBoard, moved] = move(board, direction);
    if (moved) {
      const updated = addRandomTile(newBoard);
      setBoard(updated);
      setScore((prev) => prev + 10);

      if (updated.flat().includes(2048)) setStatus("win");

      const hasMove = updated.some((row, i) =>
        row.some((cell, j) => {
          if (cell === 0) return true;
          if (i < size - 1 && cell === updated[i + 1][j]) return true;
          if (j < size - 1 && cell === row[j + 1]) return true;
          return false;
        })
      );
      if (!hasMove) setStatus("over");
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [board, status]);

  return (
    <div className="game">
      <h1>2048</h1>
      <p>Score: {score}</p>

      <div className="controls">
        <button className="restart" onClick={restartGame}>
          Restart
        </button>
        <label>
          Size:
          <input
            type="number"
            min="3"
            max="6"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="size-input"
          />
        </label>
      </div>

      <div className="board" data-size={size}>
        {board.flat().map((cell, i) => (
          <div key={i} className={`cell cell-${cell}`}>
            {cell !== 0 ? cell : ""}
          </div>
        ))}
      </div>

      {status === "win" && <div className="overlay">🎉 You Win!</div>}
      {status === "over" && <div className="overlay">😢 Game Over</div>}
    </div>
  );
}
