const current = document.body.dataset.page;

for (const link of document.querySelectorAll("header a")) {
    if (link.dataset.page === current) {
        link.setAttribute("aria-current", "page");
    }
}

const account = document.querySelector(".account");
const form = document.querySelector("form");
const notice = document.querySelector("#notice");

async function showAccount() {
    const email = sessionStorage.getItem("reader");
    if (!email) return;

    const user = await database("users", "get", email);
    if (!user) return;

    const logout = document.createElement("button");
    logout.textContent = "Logout";
    logout.onclick = () => {
        sessionStorage.removeItem("reader");
        location.reload();
    };

    account.replaceChildren(user.name, logout);
}

async function submitForm(event) {
    event.preventDefault();

    const fields = new FormData(form);
    const email = fields.get("email").trim().toLowerCase();
    const name = (fields.get("name") || "").trim();
    const password = fields.get("password");
    const button = form.querySelector("button");

    if (current !== "login" && !name) {
        notice.textContent = "Please enter a name.";
        return;
    }

    button.disabled = true;
    notice.textContent = "Please wait...";

    try {
        if (current === "contact") {
            const message = fields.get("message").trim();
            if (!message) {
                notice.textContent = "Please enter your message.";
                return;
            }

            await database("messages", "add", {
                name, email, message, createdAt: new Date().toISOString()
            });

            form.reset();
            notice.textContent = "Thank you! Your message was saved on this device.";
            return;
        }

        if (current === "signup") {
            if (password !== fields.get("confirm")) {
                notice.textContent = "The passwords do not match.";
                return;
            }

            const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
            const hash = await hashPassword(password, salt);
            await database("users", "add", { name, email, salt, hash });
            form.reset();
            notice.textContent = "Account created. Select Login to sign in.";
            return;
        }

        const user = await database("users", "get", email);

        if (!user || user.hash !== await hashPassword(password, user.salt)) {
            notice.textContent = "Incorrect email or password.";
            return;
        }

        sessionStorage.setItem("reader", email);
        location.href = document.querySelector(".brand").href;
    } catch (error) {
        notice.textContent = error.name === "ConstraintError"
            ? "That email is already registered. Try Login."
            : "Enable site storage and use HTTPS or localhost with Live Server.";
    } finally {
        button.disabled = false;
    }
}

if (form) {
    form.addEventListener("submit", submitForm);
}

showAccount().catch(() => {});

window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
});

const search = document.querySelector("#search");

if (search) {
    search.oninput = () => {
        let count = 0;
        for (const card of document.querySelectorAll(".card")) {
            card.hidden = !card.textContent.toLowerCase().includes(search.value.toLowerCase().trim());
            if (!card.hidden) count++;
        }
        document.querySelector("#count").textContent = count + " guides found";
    };
}

// Export only public game records, never personal accounts or messages.
const download = document.querySelector("#export");

if (download) {
    download.onclick = async () => {
        const data = await database("games", "getAll").catch(() => gameData);
        const blob = new Blob([JSON.stringify(data, null, 4)], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "games.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
}

openDatabase().then(db => db.close()).catch(() => {});
