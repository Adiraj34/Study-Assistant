import { useState } from "react";
import NotesForm from "../components/NotesForm.jsx";
import LoadingState from "../components/LoadingState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import TabNav from "../components/TabNav.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import Flashcards from "../components/Flashcards.jsx";
import Quiz from "../components/Quiz.jsx";

export default function HomePage({ studyGenerator }) {
  const { studyMaterial, status, error, generate} = studyGenerator;
  const [activeTab, setActiveTab] = useState("summary");
  const [lastNotes, setLastNotes] = useState("");

  const handleSubmit = (notes) => {
    setLastNotes(notes);
    setActiveTab("summary");
    generate(notes);
  };

  const handleRetry = () => {
    if (lastNotes) generate(lastNotes);
  };

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      <section aria-labelledby="notes-input">
        <NotesForm onSubmit={handleSubmit} isLoading={status === "loading"} />
      </section>

      <section className="mt-10">
        {status === "loading" && <LoadingState />}

        {status === "error" && <ErrorState message={error} onRetry={handleRetry} />}

        {status === "idle" && <EmptyState />}

        {status === "success" && studyMaterial && (
          <div>
            <TabNav
              activeTab={activeTab}
              onChange={setActiveTab}
              flashcardCount={studyMaterial.flashcards.length}
              quizCount={studyMaterial.quiz.length}
            />
            {activeTab === "summary" && <SummaryCard title={studyMaterial.title} summary={studyMaterial.summary} />}
            {activeTab === "flashcards" && <Flashcards cards={studyMaterial.flashcards} />}
            {activeTab === "quiz" && <Quiz key={lastNotes || studyMaterial.title} questions={studyMaterial.quiz} />}
          </div>
        )}
      </section>
    </main>
  );
}
