const addButton = document.getElementById("addWishButton");
const modal = document.getElementById("wishModal");
const closeButton = document.getElementById("closeModal");
const wishForm = document.getElementById("wishForm");

const tree = document.querySelector(".tree");
const wishCount = document.getElementById("wishCount");

let wishes = JSON.parse(localStorage.getItem("christmasWishes")) || [];

function renderWishes() {
document.querySelectorAll(".visitor-name").forEach(el => el.remove());

wishes.forEach((wish, index) => {
    const name = document.createElement("div");

    name.className = "visitor-name";
    name.textContent = wish.name;

    name.style.position = "absolute";
    name.style.left = `${25 + (index % 5) * 13}%`;
    name.style.top = `${75 + Math.floor(index / 5) * 22}px`;
    name.style.color = "#ffe39b";
    name.style.fontSize = "12px";
    name.style.fontWeight = "bold";
    name.style.textShadow = "0 0 8px gold";

    tree.appendChild(name);
});

wishCount.textContent = wishes.length;

}

addButton.addEventListener("click", () => {
modal.style.display = "flex";
});

closeButton.addEventListener("click", () => {
modal.style.display = "none";
});

modal.addEventListener("click", (event) => {
if (event.target === modal) {
modal.style.display = "none";
}
});

wishForm.addEventListener("submit", (event) => {
event.preventDefault();

const name = document.getElementById("visitorName").value.trim();
const wish = document.getElementById("visitorWish").value.trim();

if (!name || !wish) return;

wishes.push({
    name: name,
    wish: wish
});

localStorage.setItem("christmasWishes", JSON.stringify(wishes));

renderWishes();

wishForm.reset();
modal.style.display = "none";

alert("Your wish has been added to the Christmas tree! 🎄");

});

renderWishes();
