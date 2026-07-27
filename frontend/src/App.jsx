import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import HomePage from "./pages/HomePage.jsx";
import { useDarkMode } from "./hooks/useDarkMode.js";
import { useStudyGenerator } from "./hooks/useStudyGenerator.js";

export default function App() {
  const [isDark, toggleDark] = useDarkMode();
  const studyGenerator = useStudyGenerator();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink transition-colors duration-300 dark:bg-chalk dark:text-ink-inverted">
      <Header
        isDark={isDark}
        onToggleDark={toggleDark}
        onReset={studyGenerator.reset}
        hasSession={studyGenerator.status === "success"}
      />
      <HomePage studyGenerator={studyGenerator} />
      <Footer />
    </div>
  );
}
