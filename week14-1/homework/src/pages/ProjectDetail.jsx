import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";

function ProjectDetail() {
  const { name } = useParams();

  const username = "Anand1-cmd";

  const {
    data: project,
    loading: projectLoading,
    error: projectError,
  } = useFetch(`https://api.github.com/repos/${username}/${name}`);

  const {
    data: commits,
    loading: commitsLoading,
    error: commitsError,
  } = useFetch(
    `https://api.github.com/repos/${username}/${name}/commits?per_page=3`,
  );

  if (projectLoading) {
    return <p>Loading project details...</p>;
  }

  if (projectError) {
    return <p>Error loading project: {projectError}</p>;
  }

  return (
    <main className="section">
      <Link to="/">← Back to repositories</Link>

      <h1>{project.name}</h1>

      <p>{project.description || "No description available."}</p>

      <p>Language: {project.language || "Not specified"}</p>
      <p>Stars: {project.stargazers_count}</p>
      <p>Forks: {project.forks_count}</p>

      <a href={project.html_url} target="_blank" rel="noreferrer">
        View on GitHub
      </a>

      <section className="commits-section">
        <h2>Latest 3 Commits</h2>

        {commitsLoading && <p>Loading commits...</p>}

        {commitsError && <p>Error loading commits: {commitsError}</p>}

        {!commitsLoading && !commitsError && (
          <div className="commit-list">
            {commits && commits.length > 0 ? (
              commits.map((commit) => (
                <article className="content-card" key={commit.sha}>
                  <h3>{commit.commit.message}</h3>

                  <p>Author: {commit.commit.author?.name || "Unknown"}</p>

                  <p>
                    Date:{" "}
                    {commit.commit.author?.date
                      ? new Date(commit.commit.author.date).toLocaleString()
                      : "Unknown"}
                  </p>

                  <p>Commit: {commit.sha.substring(0, 7)}</p>
                </article>
              ))
            ) : (
              <p>No commits found.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default ProjectDetail;
