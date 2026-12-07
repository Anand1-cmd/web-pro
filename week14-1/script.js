
const $ = (id) => document.getElementById(id);

// Activity log
function log(message, type = "info") {
  const logBox = $("activityLog");
  if (!logBox) return;

  const entry = document.createElement("div");
  entry.className = `log-entry ${type}`;

  entry.textContent =
    `[${new Date().toLocaleTimeString()}] ${message}`;

  logBox.prepend(entry);
}

$("clearLog").addEventListener("click", () => {
  $("activityLog").innerHTML =
    '<div class="log-entry info">Log cleared.</div>';
});

// GitHub Repository Explorer
let repositories = [];
let githubController = null;

$("githubSearch").addEventListener("click", async () => {
  const username = $("githubUsername").value.trim();

  if (!username) {
    $("githubStatus").textContent =
      "Please enter a GitHub username.";
    return;
  }

  if (githubController) githubController.abort();

  githubController = new AbortController();

  $("githubStatus").textContent = "Loading repositories...";
  $("repoResults").innerHTML = "";

  log(`Searching GitHub user: ${username}`);

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=10&sort=updated`,
      { signal: githubController.signal }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    repositories = await response.json();

    const filter = $("languageFilter");
    filter.innerHTML =
      '<option value="all">All languages</option>';

    [...new Set(
      repositories.map(repo => repo.language).filter(Boolean)
    )].sort().forEach(language => {
      const option = document.createElement("option");
      option.value = language;
      option.textContent = language;
      filter.appendChild(option);
    });

    displayRepositories();

    $("githubStatus").textContent =
      `Found ${repositories.length} repositories.`;

    log(`Successfully loaded ${repositories.length} repositories`, "success");

  } catch (error) {
    if (error.name !== "AbortError") {
      $("githubStatus").textContent = error.message;
      log(error.message, "error");
    }
  }
});

function displayRepositories() {
  const selected = $("languageFilter").value;

  const filtered = repositories.filter(repo =>
    selected === "all" || repo.language === selected
  );

  $("repoResults").innerHTML = "";

  filtered.forEach(repo => {
    const card = document.createElement("article");
    card.className = "repo-card";

    const heading = document.createElement("h4");
    heading.textContent = repo.name;

    const description = document.createElement("p");
    description.textContent =
      repo.description || "No description available.";

    const language = document.createElement("p");
    language.textContent =
      `Language: ${repo.language || "Not specified"}`;

    const link = document.createElement("a");
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View repository →";

    card.append(heading, description, language, link);
    $("repoResults").appendChild(card);
  });

  if (!filtered.length) {
    $("repoResults").textContent = "No matching repositories.";
  }
}

$("languageFilter").addEventListener("change", displayRepositories);

// Exercise 1: useEffect cleanup simulation
let lifecycleTimer = null;

$("mountDemo").addEventListener("click", () => {
  clearTimeout(lifecycleTimer);

  $("lifecycleOutput").textContent =
    "Mounted. Request started...";

  log("Lifecycle example mounted");

  lifecycleTimer = setTimeout(() => {
    $("lifecycleOutput").textContent =
      "Request completed successfully.";

    log("Request completed", "success");
  }, 3000);
});

$("unmountDemo").addEventListener("click", () => {
  clearTimeout(lifecycleTimer);

  $("lifecycleOutput").textContent =
    "Unmounted. Cleanup executed. Request cancelled.";

  log("Component unmounted; cleanup executed", "success");
});

// Exercise 2: Fetch post
let postController = null;

$("loadPost").addEventListener("click", async () => {
  const id = Number($("postId").value);

  if (!Number.isInteger(id) || id < 1 || id > 100) {
    $("postOutput").textContent =
      "Please enter a valid post ID (1–100).";
    return;
  }

  if (postController) postController.abort();

  postController = new AbortController();

  $("postOutput").textContent = "Loading post...";

  log(`Fetching post #${id}`);

  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts/${id}`,
      { signal: postController.signal }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const post = await response.json();

    $("postOutput").innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = post.title;

    const body = document.createElement("p");
    body.textContent = post.body;

    const user = document.createElement("p");
    user.textContent = `User ID: ${post.userId}`;

    $("postOutput").append(title, body, user);

    log(`Post #${id} loaded successfully`, "success");

  } catch (error) {
    if (error.name !== "AbortError") {
      $("postOutput").textContent = error.message;
      log(error.message, "error");
    }
  }
});

// Exercise 3: JSON parsing
$("useResponseJson").addEventListener("click", async () => {
  $("jsonOutput").textContent = "Fetching data...";

  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/posts/1"
    );

    const data = await response.json();

    $("jsonOutput").textContent =
      JSON.stringify(data, null, 2);

    log("response.json() completed", "success");

  } catch (error) {
    $("jsonOutput").textContent = error.message;
    log(error.message, "error");
  }
});

$("useJsonParse").addEventListener("click", () => {
  const text = '{"name":"Anand","course":"Web Programming"}';

  const data = JSON.parse(text);

  $("jsonOutput").textContent =
    JSON.stringify(data, null, 2);

  log("JSON.parse() completed", "success");
});

$("readTwice").addEventListener("click", async () => {
  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/posts/1"
    );

    const first = await response.json();

    try {
      await response.json();
    } catch (error) {
      $("jsonOutput").textContent =
        "First read succeeded.\n\nSecond read failed: " +
        error.message +
        "\n\nA response body can only be consumed once.";

      log("Second response body read failed as expected", "error");
      return;
    }

    $("jsonOutput").textContent = JSON.stringify(first, null, 2);

  } catch (error) {
    $("jsonOutput").textContent = error.message;
  }
});

// Exercise 4: HTTP response inspection
async function inspectResponse(response) {
  const contentType =
    response.headers.get("content-type") || "";

  const status = response.status;

  let data;

  try {
    if (!response.ok) {
      throw new Error(`HTTP ${status}`);
    }

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    $("responseOutput").textContent =
      `Status: ${status}\n` +
      `OK: ${response.ok}\n` +
      `Content-Type: ${contentType}\n\n` +
      `Response:\n${JSON.stringify(data, null, 2)}`;

    log(`Response inspected: HTTP ${status}`, "success");

  } catch (error) {
    $("responseOutput").textContent =
      `Status: ${status}\n` +
      `OK: ${response.ok}\n` +
      `Content-Type: ${contentType}\n\n` +
      `Error: ${error.message}`;

    log(error.message, "error");
  }
}

$("test200").addEventListener("click", () => {
  inspectResponse(new Response(
    JSON.stringify({ message: "Success!", status: 200 }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" }
    }
  ));
});

$("test404").addEventListener("click", () => {
  inspectResponse(new Response(
    JSON.stringify({ message: "Post not found" }),
    {
      status: 404,
      headers: { "Content-Type": "application/json" }
    }
  ));
});

$("testText").addEventListener("click", () => {
  inspectResponse(new Response(
    "This is a plain text response.",
    {
      status: 200,
      headers: { "Content-Type": "text/plain" }
    }
  ));
});

log("Week 14 interactive lab initialized", "success");
