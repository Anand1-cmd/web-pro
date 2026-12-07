import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";

function Home() {
  const [selectedLanguage, setSelectedLanguage] = useState("All");

  const {
    data: repositories,
    loading,
    error,
  } = useFetch(
    "https://api.github.com/users/Anand1-cmd/repos?sort=updated&per_page=100",
  );

  const languages = ["All", "JavaScript", "CSS", "Python"];

  const filteredRepositories = repositories
    ? repositories.filter((repo) => {
        if (selectedLanguage === "All") return true;
        return repo.language === selectedLanguage;
      })
    : [];

  return (
    <main className="home-page">
      <section className="section">
        <h1>GitHub Repository Explorer</h1>
        <p>Explore my latest projects and repositories.</p>

        <div className="filter-row">
          {languages.map((language) => (
            <button
              key={language}
              className={
                selectedLanguage === language
                  ? "filter-btn active"
                  : "filter-btn"
              }
              onClick={() => setSelectedLanguage(language)}
            >
              {language}
            </button>
          ))}
        </div>

        {loading && <p>Loading repositories...</p>}

        {error && <p>Error: {error}</p>}

        {!loading && !error && (
          <div className="repo-grid">
            {filteredRepositories.length > 0 ? (
              filteredRepositories.map((repo) => (
                <article className="repo-card" key={repo.id}>
                  <h2>{repo.name}</h2>

                  <p>{repo.description || "No description available."}</p>

                  <p>Language: {repo.language || "Not specified"}</p>

                  <p>Stars: {repo.stargazers_count}</p>

                  <Link to={`/projects/${repo.name}`}>View Project</Link>
                </article>
              ))
            ) : (
              <p>No repositories found for this language.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;
