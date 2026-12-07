import useFetch from "../hooks/useFetch";

function About() {
  const {
    data: profile,
    loading,
    error,
  } = useFetch("https://api.github.com/users/Anand1-cmd");

  if (loading) {
    return <p>Loading GitHub profile...</p>;
  }

  if (error) {
    return <p>Error loading profile: {error}</p>;
  }

  return (
    <main className="section about-page">
      <h1>About Me</h1>

      {profile && (
        <div className="content-card profile-card">
          <img
            src={profile.avatar_url}
            alt={`${profile.login}'s GitHub avatar`}
            className="profile-avatar"
          />

          <h2>{profile.name || profile.login}</h2>

          <p>@{profile.login}</p>

          <p>{profile.bio || "No bio available on GitHub."}</p>

          <div className="profile-stats">
            <p>
              <strong>{profile.followers}</strong> Followers
            </p>

            <p>
              <strong>{profile.following}</strong> Following
            </p>

            <p>
              <strong>{profile.public_repos}</strong> Public Repositories
            </p>
          </div>

          <a href={profile.html_url} target="_blank" rel="noreferrer">
            Visit My GitHub Profile
          </a>
        </div>
      )}
    </main>
  );
}

export default About;
