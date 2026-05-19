const USERS = "tymova_prace__uzivatel";
const DEFAULT_AVATAR = "profile-picture.png";

const loginInfo = document.getElementById("loginInfo");
const loginForm = document.getElementById("loginForm");
const loginUsername = document.getElementById("loginUsername");
const loginAvatar = document.getElementById("loginAvatar");
const logoutButton = document.getElementById("logoutButton");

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

function showLoggedUser() {
  const username = localStorage.getItem("miniTwitterUser") || "";

  if (username === "") {
    loginInfo.textContent = "No user is logged in.";
  } else {
    loginInfo.textContent = "You are logged in as @" + username;
    loginUsername.value = username;
  }
}

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = loginUsername.value.trim();
  let avatar = loginAvatar.value.trim();

  if (username === "") {
    alert("Username cannot be empty.");
    return;
  }

  if (avatar === "") {
    avatar = DEFAULT_AVATAR;
  }

  const data = await sql(`
    SELECT username
    FROM \`${USERS}\`
    WHERE username = '${cleanSql(username)}'
  `);

  const users = getRows(data);

  if (users.length === 0) {
    await sql(`
      INSERT INTO \`${USERS}\` (username, avatar)
      VALUES ('${cleanSql(username)}', '${cleanSql(avatar)}')
    `);
  } else {
    await sql(`
      UPDATE \`${USERS}\`
      SET avatar = '${cleanSql(avatar)}'
      WHERE username = '${cleanSql(username)}'
    `);
  }

  localStorage.setItem("miniTwitterUser", username);
  location.href = "index.html";
});

logoutButton.addEventListener("click", function () {
  localStorage.removeItem("miniTwitterUser");
  loginUsername.value = "";
  loginAvatar.value = "";
  showLoggedUser();
});

showLoggedUser();
