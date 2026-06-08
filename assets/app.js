const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const notesPage = document.body.dataset.page === "notes";

if (notesPage) {
  const notesList = document.querySelector("#notes-list");
  const notesCount = document.querySelector("#notes-count");
  const filters = document.querySelector("#note-filters");
  const searchInput = document.querySelector("#note-search");
  const reader = document.querySelector("#markdown-reader");
  const readerContent = document.querySelector("#reader-content");
  const closeReader = document.querySelector(".reader-close");
  let posts = [];
  let activeFilter = "All";
  let query = "";

  const imageMap = {
    "London Walks": "assets/images/note-shanghai-walk.png",
    "Reading Notes": "assets/images/note-reading-desk.png",
    "Beyond Product": "assets/images/note-seaside.png",
    "Long Game": "assets/images/note-reading-desk.png",
    "Travel Fragments": "assets/images/note-seaside.png"
  };

  const renderPosts = () => {
    const normalized = query.trim().toLowerCase();
    const filtered = posts.filter((post) => {
      const matchFilter = activeFilter === "All" || post.channel === activeFilter;
      const haystack = `${post.title} ${post.summary} ${post.channel} ${post.tags.join(" ")}`.toLowerCase();
      return matchFilter && (!normalized || haystack.includes(normalized));
    });

    notesCount.textContent = `${filtered.length} notes · Markdown-powered`;
    notesList.innerHTML = filtered.map((post) => `
      <article class="note-list-card">
        <img src="${imageMap[post.channel] || imageMap["Beyond Product"]}" alt="${post.title} thumbnail">
        <div>
          <div class="note-meta">
            <span>${post.date}</span>
            <span>${post.channel}</span>
            <span>${post.readingTime}</span>
          </div>
          <h3>${post.title}</h3>
          <p>${post.summary}</p>
          <button type="button" data-slug="${post.slug}">Read article <i class="ri-arrow-right-line" aria-hidden="true"></i></button>
        </div>
      </article>
    `).join("");

    notesList.querySelectorAll("button[data-slug]").forEach((button) => {
      button.addEventListener("click", () => openPost(button.dataset.slug));
    });
  };

  const markdownToHtml = (markdown) => {
    const lines = markdown.split(/\r?\n/);
    const html = [];
    let inList = false;

    const inline = (text) => text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>");

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed) {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        continue;
      }

      if (trimmed.startsWith("# ")) {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        html.push(`<h1>${inline(trimmed.slice(2))}</h1>`);
      } else if (trimmed.startsWith("## ")) {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        html.push(`<h2>${inline(trimmed.slice(3))}</h2>`);
      } else if (trimmed.startsWith("### ")) {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        html.push(`<h3>${inline(trimmed.slice(4))}</h3>`);
      } else if (trimmed.startsWith("> ")) {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        html.push(`<blockquote>${inline(trimmed.slice(2))}</blockquote>`);
      } else if (trimmed.startsWith("- ")) {
        if (!inList) {
          html.push("<ul>");
          inList = true;
        }
        html.push(`<li>${inline(trimmed.slice(2))}</li>`);
      } else {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        html.push(`<p>${inline(trimmed)}</p>`);
      }
    }

    if (inList) {
      html.push("</ul>");
    }

    return html.join("");
  };

  const openPost = async (slug) => {
    const post = posts.find((item) => item.slug === slug);
    if (!post) return;

    try {
      const response = await fetch(post.file);
      const markdown = await response.text();
      readerContent.innerHTML = markdownToHtml(markdown);
      reader.hidden = false;
      reader.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      readerContent.innerHTML = `<p>This article could not be loaded. Please check that ${post.file} exists.</p>`;
      reader.hidden = false;
    }
  };

  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter;
    filters.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item === button));
    renderPosts();
  });

  searchInput.addEventListener("input", (event) => {
    query = event.target.value;
    renderPosts();
  });

  closeReader.addEventListener("click", () => {
    reader.hidden = true;
    readerContent.innerHTML = "";
  });

  fetch("content/posts.json")
    .then((response) => response.json())
    .then((data) => {
      posts = data.posts;
      renderPosts();
    })
    .catch(() => {
      notesCount.textContent = "Could not load notes. Please check content/posts.json.";
    });
}
