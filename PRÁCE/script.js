const USERS = "tymova_prace__uzivatel";
const POSTS = "tymova_prace__prispevky";
const DEFAULT_AVATAR = "profile-picture.png";

const headerAvatar = document.getElementById("headerAvatar");
const headerUsername = document.getElementById("headerUsername");
const postsList = document.getElementById("postsList");

let posts = [];

function cleanSql(text) {
  return String(text).replaceAll("\\", "\\\\").replaceAll("'", "\\'");
}

function cleanHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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

function showAvatar(url) {
  if (url && url.trim() !== "") return url;
  return DEFAULT_AVATAR;
}

function timeAgo(timestamp) {
  const now = new Date();
  const postTime = new Date(timestamp);

  const seconds = Math.floor((now - postTime) / 1000);

  if (seconds < 60) {
    return `${seconds} seconds ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minutes ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hours ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `${days} days ago`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `${months} months ago`;
  }

  const years = Math.floor(months / 12);

  return `${years} years ago`;
}

async function showUser() {
  const username = getUser();

  if (username === "") {
    headerAvatar.src = DEFAULT_AVATAR;
    headerUsername.textContent = "User";
    return;
  }

  headerUsername.textContent = "@" + username;

  const data = await sql(`
    SELECT avatar
    FROM \`${USERS}\`
    WHERE username = '${cleanSql(username)}'
  `);

  const users = getRows(data);

  if (users.length === 0) {
    headerAvatar.src = DEFAULT_AVATAR;
  } else {
    headerAvatar.src = showAvatar(users[0].avatar);
  }
}

async function loadPosts() {
  const data = await sql(`
    SELECT p.id, p.username, p.text, p.timestamp, u.avatar
    FROM \`${POSTS}\` p
    LEFT JOIN \`${USERS}\` u
    ON p.username = u.username
    ORDER BY p.timestamp DESC
  `);

  posts = getRows(data);
  showPosts();
}

function showPosts() {
  postsList.innerHTML = "";

  if (posts.length === 0) {
    postsList.innerHTML = '<p class="empty">There are no posts yet.</p>';
    return;
  }

  posts.forEach(function (post) {
    postsList.innerHTML += `
      <div class="post">
        <div class="user-row">
          <img class="avatar" src="${cleanHtml(showAvatar(post.avatar))}" alt="Avatar">
          <div>
            <strong>@${cleanHtml(post.username)}</strong>
            <p>${timeAgo(post.timestamp)}</p>
          </div>
        </div>

        <p class="post-text">${cleanHtml(post.text)}</p>

        <div class="actions">
          <button type="button" onclick="editPost(${Number(post.id)})">
            Edit
          </button>

          <button
            type="button"
            class="danger"
            onclick="deletePost(${Number(post.id)})"
          >
            Delete
          </button>
        </div>
      </div>
    `;
  });
}

function editPost(id) {
  location.href = "post.html?id=" + Number(id);
}

async function deletePost(id) {
  if (!confirm("Do you really want to delete this post?")) return;

  await sql(`
    DELETE FROM \`${POSTS}\`
    WHERE id = ${Number(id)}
  `);

  await loadPosts();
}

async function start() {
  await showUser();
  await loadPosts();
}

start();
