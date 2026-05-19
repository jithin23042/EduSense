import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Quiz from "./pages/Quiz";
import Results from "./pages/Results";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AddQuestion from "./pages/AddQuestions";




function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/results" element={<Results />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/add-question" element={<AddQuestion />} />
    </Routes>
  );
}

export default App;