
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Home from "./pages/Home";
import ProjectDetail from "./pages/ProjectDetail";
import About from "./pages/About";

import "./App.css";

function App() {
  return (
    <BrowserRouter basename="/web-pro/week14-1/homework">
      <header className="navbar">
        <nav className="nav-container">
          <Link to="/" className="logo">
            Anand<span>.</span>
          </Link>

          <div className="nav-links">
            <Link to="/">Projects</Link>
            <Link to="/about">About</Link>
          </div>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects/:name" element={<ProjectDetail />} />
      </Routes>

      <footer className="footer">
        <p>© 2026 Anand. All Rights Reserved.</p>
      </footer>
    </BrowserRouter>
  );
}

export default App;
