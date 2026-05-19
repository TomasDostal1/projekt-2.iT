const POSTS = "tymova_prace__prispevky";

const pageTitle = document.getElementById("pageTitle");
const currentUserText = document.getElementById("currentUserText");
const postForm = document.getElementById("postForm");
const postId = document.getElementById("postId");
const postText = document.getElementById("postText");
const postSubmit = document.getElementById("postSubmit");

const url = new URLSearchParams(location.search);
const editId = url.get("id");

function cleanSql(text) {
  return String(text).replaceAll("\\", "\\\\").replaceAll("'", "\\'");
}

function getRows(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.rows)) return data.rows;
  if (Array.isArray(data.result)) return data.result;
  return [];
}

function getUser() {
  return localStorage.getItem("miniTwitterUser") || "";
}

function showUser() {
  const username = getUser();

  if (username === "") {
    currentUserText.textContent = "No user is logged in.";
  } else {
    currentUserText.textContent = "Logged in as @" + username;
  }
}

async function loadPost() {
  if (!editId) return;

  const data = await sql(`
    SELECT id, text
    FROM \`${POSTS}\`
    WHERE id = ${Number(editId)}
  `);

  const posts = getRows(data);

  if (posts.length === 0) {
    alert("Post was not found.");
    location.href = "index.html";
    return;
  }

  postId.value = posts[0].id;
  postText.value = posts[0].text;
  pageTitle.textContent = "Edit post";
  postSubmit.textContent = "Save post";
}

postForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = getUser();
  const text = postText.value.trim();

  if (username === "") {
    alert("First login as a user.");
    location.href = "login.html";
    return;
  }

  if (text === "") {
    alert("Post text cannot be empty.");
    return;
  }

  if (postId.value === "") {
    await sql(`
      INSERT INTO \`${POSTS}\` (username, text, timestamp)
      VALUES ('${cleanSql(username)}', '${cleanSql(text)}', NOW())
    `);
  } else {
    await sql(`
      UPDATE \`${POSTS}\`
      SET text = '${cleanSql(text)}',
          timestamp = NOW()
      WHERE id = ${Number(postId.value)}
    `);
  }

  location.href = "index.html";
});

showUser();
loadPost();
