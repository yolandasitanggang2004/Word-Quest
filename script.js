const startGameButton = document.getElementById("startGameButton");
const introScreen = document.getElementById("introScreen");
const gameApp = document.getElementById("gameApp");

// Menampilkan halaman menu WordQuest
function showWordQuestMenu() {
  introScreen.hidden = true;
  gameApp.hidden = false;

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant",
  });
}

// Tombol Mari Bermain
startGameButton.addEventListener("click", showWordQuestMenu);

// Mengecek apakah pengunjung datang dari tombol Home
const urlParams = new URLSearchParams(window.location.search);

if (urlParams.get("menu") === "1") {
  showWordQuestMenu();
}
