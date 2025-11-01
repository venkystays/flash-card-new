import React, { useState } from 'react';
import './App.css';
import Flashcard from './components/Flashcard';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [flashcards, setFlashcards] = useState<{ question: string, answer: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFile(event.target.files[0]);
    }
  };

  const generateFlashcardsFromLLM = (content: string): Promise<{ question: string, answer: string }[]> => {
    return new Promise((resolve) => {
      // Here, we would typically send the content to a backend service
      // that interacts with an LLM. For this example, we'll simulate the
      // LLM's response with the flashcards generated from the user's notes.
      const generatedFlashcards = [
        { question: 'What percentage of an atom is empty space?', answer: 'About 99.9999999999996%' },
        { question: 'Why do we never truly touch anything?', answer: 'The electrical repulsion between electrons.' },
        { question: 'If all the empty space were removed from the atoms in all humans, what would be the size of the remaining mass?', answer: 'It would fit into a sugar cube.' },
        { question: 'When does time pass slower?', answer: 'For objects that are moving faster or are in a stronger gravitational field.' },
        { question: 'What is gravitational lensing?', answer: 'The bending of light by gravity.' },
        { question: 'Why is looking at distant stars like looking into the past?', answer: 'Because their light takes a long time to reach us.' },
        { question: 'What is the speed of light in a vacuum?', answer: 'Approximately 299,792,458 meters per second.' },
        { question: 'What is wave-particle duality of light?', answer: 'It can act as both a wave and a particle depending on the situation.' },
        { question: "How long does it take for a photon to travel from the sun's core to its surface?", answer: 'About 170,000 years.' },
        { question: "How long does it take for a photon to travel from the sun's surface to our eyes?", answer: 'About 8 minutes.' },
        { question: 'What is the composition of the universe?', answer: 'About 85% is composed of dark matter and dark energy.' },
        { question: 'How many galaxies are there in the universe?', answer: 'More than there are grains of sand on Earth.' },
        { question: 'What is the Big Bang theory?', answer: 'The universe began as an infinitely hot and dense point that expanded rapidly.' },
      ];
      setTimeout(() => {
        resolve(generatedFlashcards);
      }, 2000);
    });
  };

  const handleGenerateFlashcards = async () => {
    if (!file) {
      alert('Please select a file first.');
      return;
    }

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      const generatedFlashcards = await generateFlashcardsFromLLM(content);
      setFlashcards(generatedFlashcards);
      setLoading(false);
    };
    reader.readAsText(file);
  };

  return (
    <div className="App">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <a className="navbar-brand" href="/">Flashcard Generator</a>
        </div>
      </nav>
      <div className="container mt-4">
        <div className="row">
          <div className="col-md-6 offset-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Upload Your Notes</h5>
                <p className="card-text">Upload a .txt or .md file to generate flashcards.</p>
                <div className="input-group">
                  <input type="file" className="form-control" onChange={handleFileChange} accept=".txt,.md" />
                  <button className="btn btn-primary" type="button" onClick={handleGenerateFlashcards} disabled={!file || loading}>
                    {loading ? 'Generating...' : 'Generate Flashcards'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row mt-4">
          {loading && (
            <div className="col-12 text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          )}
          {flashcards.map((flashcard, index) => (
            <div className="col-md-4 mb-4" key={index}>
              <Flashcard question={flashcard.question} answer={flashcard.answer} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
