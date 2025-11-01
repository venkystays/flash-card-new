import React, { useState, useEffect } from 'react';
import './App.css';
import Flashcard from './components/Flashcard';

interface Flashcard {
  question: string;
  answer: string;
}

interface Topics {
  [topic: string]: Flashcard[];
}

interface Subjects {
  [subject: string]: Topics;
}

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [subjects, setSubjects] = useState<Subjects>({});
  const [loading, setLoading] = useState(false);
  const [editingSubject, setEditingSubject] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<{ subject: string, topic: string } | null>(null);
  const [flippedStates, setFlippedStates] = useState<boolean[]>([]);

  useEffect(() => {
    if (selectedTopic) {
      const flashcardCount = subjects[selectedTopic.subject]?.[selectedTopic.topic]?.length || 0;
      setFlippedStates(new Array(flashcardCount).fill(false));
    }
  }, [selectedTopic, subjects]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFile(event.target.files[0]);
    }
  };

  const generateFlashcardsFromLLM = (content: string, userCategories: Subjects): Promise<Subjects> => {
    return new Promise((resolve) => {
      const generatedFlashcards: Subjects = {
        'Physics': {
          'Matter and Space': [
            { question: 'What percentage of an atom is empty space?', answer: 'About 99.9999999999996%' },
            { question: 'Why do we never truly touch anything?', answer: 'The electrical repulsion between electrons.' },
          ],
          'Time and Gravity': [
            { question: 'When does time pass slower?', answer: 'For objects that are moving faster or are in a stronger gravitational field.' },
          ],
        },
        'Cosmology': {
          'Universe': [
            { question: 'What is the composition of the universe?', answer: 'About 85% is composed of dark matter and dark energy.' },
          ],
        },
        ...userCategories,
      };
      setTimeout(() => {
        resolve(generatedFlashcards);
      }, 1000);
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
      const generatedFlashcards = await generateFlashcardsFromLLM(content, subjects);
      setSubjects(generatedFlashcards);
      setLoading(false);
    };
    reader.readAsText(file);
  };

  const handleRenameSubject = (oldSubject: string, newSubject: string) => {
    if (newSubject && oldSubject !== newSubject) {
      const newSubjects = { ...subjects };
      newSubjects[newSubject] = newSubjects[oldSubject];
      delete newSubjects[oldSubject];
      setSubjects(newSubjects);
    }
    setEditingSubject(null);
  };

  const handleRenameTopic = (subject: string, oldTopic: string, newTopic: string) => {
    if (newTopic && oldTopic !== newTopic) {
      const newSubjects = { ...subjects };
      newSubjects[subject][newTopic] = newSubjects[subject][oldTopic];
      delete newSubjects[subject][oldTopic];
      setSubjects(newSubjects);
    }
    setEditingTopic(null);
  };

  const handleFlip = (index: number, isFlipped: boolean) => {
    const newFlippedStates = [...flippedStates];
    newFlippedStates[index] = isFlipped;
    setFlippedStates(newFlippedStates);
  };

  return (
    <div className="App">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <a className="navbar-brand" href="/">Flashcard Generator</a>
        </div>
      </nav>
      <div className="container-fluid mt-4">
        <div className="row">
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Upload Your Notes</h5>
                <div className="input-group mb-3">
                  <input type="file" className="form-control" onChange={handleFileChange} accept=".txt,.md" />
                </div>
                <button className="btn btn-primary w-100" type="button" onClick={handleGenerateFlashcards} disabled={!file || loading}>
                  {loading ? 'Generating...' : 'Generate Flashcards'}
                </button>
              </div>
            </div>
            <h5 className="mt-4">Subjects</h5>
            <div className="accordion" id="subjectsAccordion">
              {Object.keys(subjects).map((subject, subjectIndex) => (
                <div
                  className="accordion-item"
                  key={subjectIndex}
                >
                  <h2 className="accordion-header" id={`subject-heading-${subjectIndex}`}>
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target={`#subject-collapse-${subjectIndex}`} aria-expanded="false" aria-controls={`subject-collapse-${subjectIndex}`}>
                      {editingSubject === subject ? (
                        <input
                          type="text"
                          defaultValue={subject}
                          onBlur={(e) => handleRenameSubject(subject, (e.target as HTMLInputElement).value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleRenameSubject(subject, (e.target as HTMLInputElement).value);
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span onClick={() => setEditingSubject(subject)}>{subject}</span>
                      )}
                    </button>
                  </h2>
                  <div id={`subject-collapse-${subjectIndex}`} className={`accordion-collapse collapse`} aria-labelledby={`subject-heading-${subjectIndex}`}>
                    <div className="list-group list-group-flush">
                      {Object.keys(subjects[subject]).map((topic, topicIndex) => (
                        <a href="#" className={`list-group-item list-group-item-action ${selectedTopic?.subject === subject && selectedTopic?.topic === topic ? 'active' : ''}`}
                          key={topicIndex} onClick={() => setSelectedTopic({ subject, topic })}>
                          {editingTopic === topic ? (
                            <input
                              type="text"
                              defaultValue={topic}
                              onBlur={(e) => handleRenameTopic(subject, topic, (e.target as HTMLInputElement).value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  handleRenameTopic(subject, topic, (e.target as HTMLInputElement).value);
                                }
                              }}
                              autoFocus
                            />
                          ) : (
                            <span onClick={(e) => { e.stopPropagation(); setEditingTopic(topic); }}>{topic}</span>
                          )}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-md-9">
            {selectedTopic && subjects[selectedTopic.subject] && subjects[selectedTopic.subject][selectedTopic.topic] ? (
              <div className="row">
                {subjects[selectedTopic.subject][selectedTopic.topic].map((flashcard, flashcardIndex) => (
                  <div className="col-md-4 mb-4" key={flashcardIndex}>
                    <Flashcard
                      question={flashcard.question}
                      answer={flashcard.answer}
                      isFlipped={flippedStates[flashcardIndex]}
                      onFlip={() => handleFlip(flashcardIndex, !flippedStates[flashcardIndex])}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center">
                <p>Select a topic to view flashcards.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
