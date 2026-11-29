
/* =====================================================
   GITHUB EXPLORER
   Synent Technologies - Task 6
===================================================== */


/* =====================================================
   1. SELECT HTML ELEMENTS
===================================================== */

const searchForm = document.getElementById("search-form");
const usernameInput = document.getElementById("username-input");
const searchButton = document.getElementById("search-btn");

const statusMessage = document.getElementById("status-message");

const profileSection = document.getElementById("profile-section");
const repositoriesSection = document.getElementById("repositories");

const profileAvatar = document.getElementById("profile-avatar");
const profileName = document.getElementById("profile-name");
const profileUsername = document.getElementById("profile-username");
const profileBio = document.getElementById("profile-bio");

const profileLocation = document.getElementById("profile-location");
const profileCompany = document.getElementById("profile-company");
const profileBlog = document.getElementById("profile-blog");
const profileGithubLink = document.getElementById("profile-github-link");

const followersCount = document.getElementById("followers-count");
const followingCount = document.getElementById("following-count");
const reposCount = document.getElementById("repos-count");

const repositoryTotal = document.getElementById("repository-total");
const repositoriesList = document.getElementById("repositories-list");

const languageFilter = document.getElementById("language-filter");
const repositorySort = document.getElementById("repository-sort");


/* =====================================================
   2. APPLICATION STATE
===================================================== */

let allRepositories = [];
let currentRequestId = 0;


/* =====================================================
   3. STATUS MESSAGE
===================================================== */

function showStatus(message, type = "info") {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    statusMessage.classList.remove("hidden");
}

function hideStatus() {
    statusMessage.textContent = "";
    statusMessage.classList.add("hidden");
}


/* =====================================================
   4. LOADING STATE
===================================================== */

function setLoading(isLoading) {
    searchButton.disabled = isLoading;
    searchButton.textContent = isLoading ? "Searching..." : "Search Profile";
}


/* =====================================================
   5. RESET DISPLAY
===================================================== */

function resetResults() {
    profileSection.classList.add("hidden");
    repositoriesSection.classList.add("hidden");

    repositoriesList.replaceChildren();

    allRepositories = [];
}


/* =====================================================
   6. FETCH GITHUB PROFILE
===================================================== */

async function fetchUser(username) {
    const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (response.status === 404) {
        throw new Error("GitHub user not found. Check the username.");
    }

    if (response.status === 403) {
        throw new Error("GitHub API rate limit reached. Try again later.");
    }

    if (!response.ok) {
        throw new Error("Unable to fetch GitHub profile.");
    }

    return response.json();
}


/* =====================================================
   7. FETCH USER REPOSITORIES
===================================================== */

async function fetchRepositories(username) {
    const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`
    );

    if (response.status === 403) {
        throw new Error("GitHub API rate limit reached. Try again later.");
    }

    if (!response.ok) {
        throw new Error("Unable to fetch repositories.");
    }

    return response.json();
}


/* =====================================================
   8. DISPLAY USER PROFILE
===================================================== */

function displayProfile(user) {
    profileSection.classList.remove("hidden");

    profileAvatar.src = user.avatar_url;
    profileAvatar.alt = `${user.login}'s GitHub avatar`;

    profileName.textContent = user.name || user.login;

    profileUsername.textContent = `@${user.login}`;
    profileUsername.href = user.html_url;

    profileGithubLink.href = user.html_url;

    profileBio.textContent = user.bio || "No bio available.";

    profileLocation.textContent = user.location || "Not specified";
    profileCompany.textContent = user.company || "Not specified";

    if (user.blog) {
        const blog = user.blog.trim();

        const blogUrl = /^https?:\/\//i.test(blog)
            ? blog
            : `https://${blog}`;

        try {
            const parsedUrl = new URL(blogUrl);

            if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
                profileBlog.href = parsedUrl.href;
                profileBlog.textContent = blog;
                profileBlog.classList.remove("hidden");
            } else {
                throw new Error("Invalid website URL");
            }
        } catch {
            profileBlog.removeAttribute("href");
            profileBlog.textContent = "Invalid website URL";
        }
    } else {
        profileBlog.removeAttribute("href");
        profileBlog.textContent = "No website available";
    }

    followersCount.textContent = user.followers.toLocaleString();
    followingCount.textContent = user.following.toLocaleString();
    reposCount.textContent = user.public_repos.toLocaleString();

    profileAvatar.onerror = () => {
        profileAvatar.onerror = null;
        profileAvatar.src = "https://placehold.co/150x150?text=No+Avatar";
    };
}


/* =====================================================
   9. DISPLAY REPOSITORIES
===================================================== */

function displayRepositories(repositories) {
    repositoriesList.replaceChildren();

    repositoryTotal.textContent = repositories.length.toLocaleString();

    if (repositories.length === 0) {
        const emptyMessage = document.createElement("div");

        emptyMessage.className = "empty-repositories";
        emptyMessage.textContent = allRepositories.length
            ? "No repositories match the selected language."
            : "This user has no public repositories.";

        repositoriesList.appendChild(emptyMessage);
        return;
    }

    repositories.forEach((repo) => {
        const card = document.createElement("article");
        card.className = "repository-card";

        const title = document.createElement("h3");
        const link = document.createElement("a");

        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = repo.name;

        title.appendChild(link);

        const description = document.createElement("p");
        description.textContent =
            repo.description || "No description available.";

        const metadata = document.createElement("div");
        metadata.className = "repository-meta";

        const language = document.createElement("span");
        language.textContent = `● ${repo.language || "No language"}`;

        const stars = document.createElement("span");
        stars.textContent = `★ ${repo.stargazers_count.toLocaleString()}`;

        const forks = document.createElement("span");
        forks.textContent = `⑂ ${repo.forks_count.toLocaleString()}`;

        metadata.append(language, stars, forks);

        const updated = document.createElement("small");

        updated.textContent = `Updated ${new Date(
            repo.updated_at
        ).toLocaleDateString()}`;

        card.append(title, description, metadata, updated);

        repositoriesList.appendChild(card);
    });
}


/* =====================================================
   10. POPULATE LANGUAGE FILTER
===================================================== */

function populateLanguageFilter(repositories) {
    languageFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Languages";

    languageFilter.appendChild(allOption);

    const languages = [
        ...new Set(
            repositories
                .map((repo) => repo.language)
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    languages.forEach((language) => {
        const option = document.createElement("option");

        option.value = language;
        option.textContent = language;

        languageFilter.appendChild(option);
    });
}


/* =====================================================
   11. FILTER AND SORT REPOSITORIES
===================================================== */

function updateRepositoryDisplay() {
    const selectedLanguage = languageFilter.value;
    const selectedSort = repositorySort.value;

    let displayedRepositories = [...allRepositories];

    // Language filtering
    if (selectedLanguage !== "all") {
        displayedRepositories = displayedRepositories.filter(
            (repo) => repo.language === selectedLanguage
        );
    }

    // Sorting
    if (selectedSort === "stars") {
        displayedRepositories.sort(
            (a, b) => b.stargazers_count - a.stargazers_count
        );
    } else if (selectedSort === "updated") {
        displayedRepositories.sort(
            (a, b) =>
                new Date(b.updated_at) - new Date(a.updated_at)
        );
    } else if (selectedSort === "name") {
        displayedRepositories.sort(
            (a, b) => a.name.localeCompare(b.name)
        );
    }

    displayRepositories(displayedRepositories);
}


/* =====================================================
   12. SEARCH GITHUB USER
===================================================== */

async function searchGitHubUser(username) {
    const cleanUsername = username.trim();

    if (!cleanUsername) {
        showStatus("Please enter a GitHub username.", "error");
        usernameInput.focus();
        return;
    }

    const requestId = ++currentRequestId;

    setLoading(true);
    hideStatus();
    resetResults();

    showStatus("Connecting to GitHub API...", "loading");

    try {
        // Fetch profile and repositories simultaneously
        const [user, repositories] = await Promise.all([
            fetchUser(cleanUsername),
            fetchRepositories(cleanUsername)
        ]);

        // Ignore outdated search results
        if (requestId !== currentRequestId) return;

        allRepositories = repositories;

        // Reset filter and sorting
        languageFilter.value = "all";
        repositorySort.value = "updated";

        // Populate language options
        populateLanguageFilter(allRepositories);

        // Display profile
        displayProfile(user);

        // Display repositories
        updateRepositoryDisplay();

        repositoriesSection.classList.remove("hidden");

        showStatus(
            `Successfully loaded ${user.login}'s GitHub profile!`,
            "success"
        );

    } catch (error) {
        if (requestId !== currentRequestId) return;

        showStatus(
            error.message || "Something went wrong. Please try again.",
            "error"
        );

    } finally {
        if (requestId === currentRequestId) {
            setLoading(false);
        }
    }
}


/* =====================================================
   13. SEARCH FORM EVENT
===================================================== */

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    searchGitHubUser(usernameInput.value);
});


/* =====================================================
   14. FILTER EVENT
===================================================== */

languageFilter.addEventListener("change", () => {
    updateRepositoryDisplay();
});


/* =====================================================
   15. SORT EVENT
===================================================== */

repositorySort.addEventListener("change", () => {
    updateRepositoryDisplay();
});


/* =====================================================
   16. INITIALIZE APPLICATION
===================================================== */

console.log("GitHub Explorer initialized successfully!");
console.log("GitHub API integration ready.");
