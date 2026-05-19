const TABLE_USERS = "tymova_prace__uzivatel";
const TABLE_POSTS = "tymova_prace__prispevky";
const userForm = document.getElementById("userForm");
const oldUsernameInput = document.getElementById("oldUsername");
const usernameInput = document.getElementById("username");
const avatarInput = document.getElementById("avatar");
const userSubmit = document.getElementById("userSubmit");
const usersList = document.getElementById("usersList");
const postForm = document.getElementById("postForm");
const postIdInput = document.getElementById("postId");
const postUsernameSelect = document.getElementById("postUsername");
const postTextInput = document.getElementById("postText");
const postSubmit = document.getElementById("postSubmit");
const postsList = document.getElementById("postsList");
let users = [];
let posts = [];
function escapeSql(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("'", "\\'")
    .replaceAll('"', '\\"');
}
function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
function getRows(response) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.rows)) return response.rows;
  if (Array.isArray(response.result)) return response.result;
  return [];
}
function avatarOrDefault(avatar) {
  if (avatar && avatar.trim() !== "") {
    return avatar;
  }
  return "https://via.placeholder.com/100?text=User";
}
function formatDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) {
    return dateValue;
  }
  return date.toLocaleString("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
async function loadUsers() {
  const response = await sql(`
       SELECT
           username,
           avatar
       FROM \`${TABLE_USERS}\`
       ORDER BY username ASC
   `);
  users = getRows(response);
  renderUsers();
  renderUserSelect();
}
async function loadPosts() {
  const response = await sql(`
       SELECT
p.id,
           p.username,
           p.text,
           p.timestamp,
           u.avatar
       FROM \`${TABLE_POSTS}\` p
       LEFT JOIN \`${TABLE_USERS}\` u
       ON p.username = u.username
       ORDER BY p.timestamp DESC
   `);
  posts = getRows(response);
  renderPosts();
}
function renderUsers() {
  usersList.innerHTML = "";
  if (users.length === 0) {
    usersList.innerHTML = `<p class="empty">Zatím nejsou žádní uživatelé.</p>`;
    return;
  }
  users.forEach((user) => {
    const username = escapeHtml(user.username);
    const avatar = escapeHtml(avatarOrDefault(user.avatar));
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `
<div class="user-row">
<img src="${avatar}" class="avatar" alt="Avatar">
<div>
<strong>@${username}</strong>
<p>${escapeHtml(user.avatar || "Bez avataru")}</p>
</div>
</div>
<div class="actions">
<button onclick="editUser('${escapeHtml(user.username)}')">Upravit</button>
<button class="danger" onclick="deleteUser('${escapeHtml(user.username)}')">Smazat</button>
</div>
       `;
    usersList.appendChild(div);
  });
}
function renderUserSelect() {
  postUsernameSelect.innerHTML = `<option value="">Vyber autora</option>`;
  users.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.username;
    option.textContent = `@${user.username}`;
    postUsernameSelect.appendChild(option);
  });
}
function renderPosts() {
  postsList.innerHTML = "";
  if (posts.length === 0) {
    postsList.innerHTML = `<p class="empty">Zatím nejsou žádné příspěvky.</p>`;
    return;
  }
  posts.forEach((post) => {
    const div = document.createElement("div");
    div.className = "post";
    div.innerHTML = `
<div class="user-row">
<img src="${escapeHtml(avatarOrDefault(post.avatar))}" class="avatar" alt="Avatar">
<div>
<strong>@${escapeHtml(post.username)}</strong>
<p>${escapeHtml(formatDate(post.timestamp))}</p>
</div>
</div>
<p class="post-text">${escapeHtml(post.text)}</p>
<div class="actions">
<button onclick="editPost(${Number(post.id)})">Upravit</button>
<button class="danger" onclick="deletePost(${Number(post.id)})">Smazat</button>
</div>
       `;
    postsList.appendChild(div);
  });
}
userForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const oldUsername = oldUsernameInput.value.trim();
  const newUsername = usernameInput.value.trim();
  const avatar = avatarInput.value.trim();
  if (newUsername === "") {
    alert("Username nesmí být prázdný.");
    return;
  }
  if (oldUsername === "") {
    await sql(`
           INSERT INTO \`${TABLE_USERS}\`
           (username, avatar)
           VALUES
           ('${escapeSql(newUsername)}', '${escapeSql(avatar)}')
       `);
  } else {
    await sql(`
           UPDATE \`${TABLE_USERS}\`
           SET
               username = '${escapeSql(newUsername)}',
               avatar = '${escapeSql(avatar)}'
           WHERE username = '${escapeSql(oldUsername)}'
       `);
    await sql(`
           UPDATE \`${TABLE_POSTS}\`
           SET username = '${escapeSql(newUsername)}'
           WHERE username = '${escapeSql(oldUsername)}'
       `);
  }
  userForm.reset();
  oldUsernameInput.value = "";
  userSubmit.textContent = "Přidat uživatele";
  await loadUsers();
  await loadPosts();
});
window.editUser = function (username) {
  const user = users.find((u) => u.username === username);
  if (!user) {
    alert("Uživatel nenalezen.");
    return;
  }
  oldUsernameInput.value = user.username;
  usernameInput.value = user.username;
  avatarInput.value = user.avatar;
  userSubmit.textContent = "Uložit změny";
};
window.deleteUser = async function (username) {
  const confirmed = confirm(
    `Opravdu chceš smazat uživatele @${username}? Smažou se i jeho příspěvky.`,
  );
  if (!confirmed) return;
  await sql(`
       DELETE FROM \`${TABLE_POSTS}\`
       WHERE username = '${escapeSql(username)}'
   `);
  await sql(`
       DELETE FROM \`${TABLE_USERS}\`
       WHERE username = '${escapeSql(username)}'
   `);
  await loadUsers();
  await loadPosts();
};
postForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const id = postIdInput.value.trim();
  const postUsername = postUsernameSelect.value;
  const text = postTextInput.value.trim();
  if (postUsername === "") {
    alert("Vyber autora příspěvku.");
    return;
  }
  if (text === "") {
    alert("Text příspěvku nesmí být prázdný.");
    return;
  }
  if (id === "") {
    await sql(`
           INSERT INTO \`${TABLE_POSTS}\`
           (username, text, timestamp)
           VALUES
           ('${escapeSql(postUsername)}', '${escapeSql(text)}', NOW())
       `);
  } else {
    await sql(`
           UPDATE \`${TABLE_POSTS}\`
           SET
               username = '${escapeSql(postUsername)}',
               text = '${escapeSql(text)}',
               timestamp = NOW()
           WHERE id = ${Number(id)}
       `);
  }
  postForm.reset();
  postIdInput.value = "";
  postSubmit.textContent = "Přidat příspěvek";
  await loadPosts();
});
window.editPost = function (id) {
  const post = posts.find((p) => Number(p.id) === Number(id));
  if (!post) {
    alert("Příspěvek nenalezen.");
    return;
  }
  postIdInput.value = post.id;
  postUsernameSelect.value = post.username;
  postTextInput.value = post.text;
  postSubmit.textContent = "Uložit změny";
};
window.deletePost = async function (id) {
  const confirmed = confirm("Opravdu chceš smazat tento příspěvek?");
  if (!confirmed) return;
  await sql(`
       DELETE FROM \`${TABLE_POSTS}\`
       WHERE id = ${Number(id)}
   `);
  await loadPosts();
};
async function init() {
  await loadUsers();
  await loadPosts();
}
init();
