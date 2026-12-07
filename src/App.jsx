import { useEffect, useState } from 'react'
import './App.css'

const POKEMON_IDS = [25, 26, 172, 133, 7, 4, 1, 39, 52, 54, 143, 94];

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function App() {
  const [cards, setCards] = useState([]);
  const [clickedIds, setClickedIds] = useState([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadPokemon() {
      try {
        const results = await Promise.all(
          POKEMON_IDS.map((id) =>
            fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((res) => {
              if (!res.ok) throw new Error("Failed to fetch Pokémon");
              return res.json();
            })
          )
        );

        if (ignore) return;

        setCards(
          results.map((p) => ({
            id: p.id,
            name: p.name,
            image: p.sprites.other["home"].front_default,
          }))
        );
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPokemon();

    return () => {
      ignore = true;
    };
  }, []);

  function handleCardClick(id) {
    if (clickedIds.includes(id)) {
      setScore(0);
      setClickedIds([]);
    } else {
      const newScore = score + 1;
      setScore(newScore);
      setClickedIds([...clickedIds, id]);
      if (newScore > bestScore) setBestScore(newScore);
    }
    setCards(shuffle(cards));
  }

  const hasWon = cards.length > 0 && score === cards.length;

  if (loading) return <p className='status'>Loading...</p>;
  if (error) return <p className='status'>Error: {error}</p>;

  return (
    <div className='app'>
      <header>
        <h1>Pokémon Memory Game</h1>
        <p>Click each card once. Click the same one twice and you start over!</p>
        <div className="scores">
          <span>Score: {score}</span>
          <span>Best: {bestScore}</span>
        </div>
        {hasWon && <p className="win">You win! 🎉 Click any card to play again.</p>}
      </header>

      <div className="grid">
        {cards.map((card) => (
          <button
            key={card.id}
            className="card"
            onClick={() => handleCardClick(card.id)}
          >
            <img src={card.image} alt={card.name} />
            <span>{card.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;
