import { useState, useEffect, useCallback } from "react";
import "./App.css";

interface Flashcard {
  id: string;
  front: string;
  back: string;
}

type View = "home" | "study";

const STORAGE_KEY = "flashcard-study-cards";

function loadCards(): Flashcard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCards(cards: Flashcard[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export default function App() {
  const [cards, setCards] = useState<Flashcard[]>(loadCards);
  const [view, setView] = useState<View>("home");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  // Study state
  const [studyQueue, setStudyQueue] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [gotItCount, setGotItCount] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    saveCards(cards);
  }, [cards]);

  const addCard = () => {
    const trimmedFront = front.trim();
    const trimmedBack = back.trim();
    if (!trimmedFront || !trimmedBack) return;
    const newCard: Flashcard = {
      id: crypto.randomUUID(),
      front: trimmedFront,
      back: trimmedBack,
    };
    setCards((prev) => [...prev, newCard]);
    setFront("");
    setBack("");
  };

  const deleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const startStudy = useCallback(() => {
    if (cards.length === 0) return;
    setStudyQueue([...cards]);
    setCurrentIndex(0);
    setFlipped(false);
    setGotItCount(0);
    setFinished(false);
    setView("study");
  }, [cards]);

  const handleGotIt = () => {
    setGotItCount((c) => c + 1);
    advance();
  };

  const handleReviewAgain = () => {
    setStudyQueue((prev) => [...prev, prev[currentIndex]]);
    advance();
  };

  const advance = () => {
    setFlipped(false);
    const nextIndex = currentIndex + 1;
    if (nextIndex >= studyQueue.length) {
      setFinished(true);
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  const currentCard = studyQueue[currentIndex] ?? null;

  if (view === "study") {
    if (finished) {
      return (
        <div className="container">
          <h1>Session Complete</h1>
          <p className="progress">
            You got <strong>{gotItCount}</strong> of{" "}
            <strong>{cards.length}</strong> cards on the first try.
          </p>
          <button className="btn primary" onClick={() => setView("home")}>
            Back to Cards
          </button>
          <button className="btn" onClick={startStudy} style={{ marginLeft: 8 }}>
            Study Again
          </button>
        </div>
      );
    }

    return (
      <div className="container">
        <div className="study-header">
          <button className="btn small" onClick={() => setView("home")}>
            &larr; Back
          </button>
          <span className="progress">
            Card {currentIndex + 1} of {studyQueue.length} &middot;{" "}
            {gotItCount} got it
          </span>
        </div>

        {currentCard && (
          <>
            <div
              className={`card-scene ${flipped ? "is-flipped" : ""}`}
              onClick={() => !flipped && setFlipped(true)}
            >
              <div className="card-inner">
                <div className="card-face card-front">
                  <p>{currentCard.front}</p>
                  {!flipped && (
                    <span className="hint">Click to reveal answer</span>
                  )}
                </div>
                <div className="card-face card-back">
                  <p>{currentCard.back}</p>
                </div>
              </div>
            </div>

            {flipped && (
              <div className="actions">
                <button className="btn success" onClick={handleGotIt}>
                  Got it
                </button>
                <button className="btn danger" onClick={handleReviewAgain}>
                  Review again
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Home view
  return (
    <div className="container">
      <h1>Flashcard Study</h1>

      <div className="add-form">
        <input
          type="text"
          placeholder="Question (front)"
          value={front}
          onChange={(e) => setFront(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCard()}
        />
        <input
          type="text"
          placeholder="Answer (back)"
          value={back}
          onChange={(e) => setBack(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCard()}
        />
        <button className="btn primary" onClick={addCard}>
          Add Card
        </button>
      </div>

      {cards.length > 0 && (
        <button className="btn primary study-btn" onClick={startStudy}>
          Study All ({cards.length} card{cards.length !== 1 ? "s" : ""})
        </button>
      )}

      {cards.length === 0 && (
        <p className="empty">No flashcards yet. Add some above to get started.</p>
      )}

      <ul className="card-list">
        {cards.map((card) => (
          <li key={card.id} className="card-item">
            <div className="card-item-content">
              <strong>{card.front}</strong>
              <span className="separator">&rarr;</span>
              <span>{card.back}</span>
            </div>
            <button
              className="btn small danger"
              onClick={() => deleteCard(card.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
