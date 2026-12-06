// =====================================
// CHRISTMAS WISH TREE
// Supabase Integration
// =====================================

const addButton = document.getElementById("addWishButton");
const modal = document.getElementById("wishModal");
const closeButton = document.getElementById("closeModal");
const wishForm = document.getElementById("wishForm");

const tree = document.querySelector(".tree");
const wishCount = document.getElementById("wishCount");

const ornamentIcons = {
    star: "⭐",
    bell: "🔔",
    snowflake: "❄️",
    gift: "🎁",
    candy: "🍬"
};


// =====================================
// LOAD WISHES FROM SUPABASE
// =====================================

async function loadWishes() {

    const { data, error } = await supabaseClient
        .from("tree_names")
        .select("id, display_name, ornament, created_at")
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Loading error:", error);
        return;
    }

    renderWishes(data);
}


// =====================================
// DISPLAY ORNAMENTS ON TREE
// =====================================

function renderWishes(wishes) {

    document.querySelectorAll(".visitor-name, .visitor-ornament")
        .forEach(element => element.remove());

    wishes.forEach((wish, index) => {

        const ornament = document.createElement("div");

        ornament.className = "visitor-ornament";

        ornament.textContent =
            ornamentIcons[wish.ornament] || "🎄";

        const column = index % 5;
        const row = Math.floor(index / 5);

        ornament.style.left = `${15 + column * 17}%`;
        ornament.style.top = `${25 + row * 35}px`;

        tree.appendChild(ornament);

        const name = document.createElement("div");

        name.className = "visitor-name";
        name.textContent = wish.display_name;

        name.style.left = `${15 + column * 17}%`;
        name.style.top = `${55 + row * 35}px`;

        tree.appendChild(name);

    });

    wishCount.textContent = wishes.length;
}


// =====================================
// OPEN AND CLOSE FORM
// =====================================

addButton.addEventListener("click", () => {
    modal.style.display = "flex";
});

closeButton.addEventListener("click", () => {
    modal.style.display = "none";
});

modal.addEventListener("click", event => {

    if (event.target === modal) {
        modal.style.display = "none";
    }

});


// =====================================
// SUBMIT A CHRISTMAS WISH
// =====================================

wishForm.addEventListener("submit", async event => {

    event.preventDefault();

    const name = document
        .getElementById("visitorName")
        .value.trim();

    const message = document
        .getElementById("visitorWish")
        .value.trim();

    if (!name || !message) {
        alert("Please complete both fields!");
        return;
    }

    const submitButton = wishForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Hanging your wish...";

    try {

        const { data, error } = await supabaseClient.rpc(
            "submit_wish",
            {
                p_name: name,
                p_ornament: "star",
                p_message: message
            }
        );

        if (error) {
            throw error;
        }

        alert("Your wish is now hanging on our Christmas tree! 🎄");

        wishForm.reset();
        modal.style.display = "none";

        await loadWishes();

    } catch (error) {

        console.error("Submission error:", error);

            alert(
        "Error: " +
        (error.message || JSON.stringify(error))
    );

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Hang My Wish 🎄";

    }

});


// =====================================
// INITIALIZE WEBSITE
// =====================================

loadWishes();
