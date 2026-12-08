

/* ==========================================
   APPLICATION STATE
========================================== */

export const $ = (selector) => document.querySelector(selector);

const params = new URLSearchParams(window.location.search);

export const state = {
    language: params.get("lang") === "es"
        || params.get("lang") === "en"
        ? params.get("lang")
        : localStorage.getItem("portfolio-language") === "es"
            ? "es"
            : "en",

    theme: localStorage.getItem("portfolio-theme") === "light"
        ? "light"
        : "dark",

    data: null,
    baseline: null,
    dirty: false
};

/* ==========================================
   DOM UTILITIES
========================================== */

export function element(tag, className = "", text = "") {
    const node = document.createElement(tag);

    if (className) node.className = className;

    node.textContent = text;

    return node;
}

export function translate(value) {
    if (typeof value === "string") return value;

    return value?.[state.language]
        || value?.en
        || value?.es
        || "";
}

export function safeURL(value, image = false) {
    if (!value) return "";

    if (
        image &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
    ) {
        return value;
    }

    try {
        const url = new URL(value, document.baseURI);

        if (image) {
            return url.protocol === "https:"
                || url.origin === location.origin
                && url.protocol === "http:"
                ? url.href
                : "";
        }

        return ["https:", "http:", "mailto:"].includes(url.protocol)
            ? url.href
            : "";

    } catch {
        return "";
    }
}

function createLink(label, url, className = "button") {
    const validURL = safeURL(url);

    if (!validURL) return null;

    const link = element("a", className, label);

    link.href = validURL;

    if (validURL.startsWith("https://")
        || validURL.startsWith("http://")) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }

    return link;
}

/* ==========================================
   COMPONENTS
========================================== */

function createTags(technologies = []) {
    const container = element("div", "tags");

    technologies.forEach((technology) => {
        container.append(
            element("span", "tag", technology)
        );
    });

    return container;
}

function createCard(item, section) {
    const card = element("article", "card");

    const title = translate(item.title);
    const description = translate(item.description);
    const details = translate(item.details);
    const imageURL = safeURL(item.image, true);

    if (imageURL) {
        const image = element("img", "card-image");

        image.src = imageURL;
        image.alt = title;
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.replaceWith(
                element("div", "card-placeholder", "JF.")
            );
        });

        card.append(image);

    } else if (section === "projects") {
        card.append(
            element("div", "card-placeholder", "JF.")
        );
    }

    const body = element("div", "card-body");

    body.append(element("h3", "", title));

    const meta = [
        item.organization,
        item.period
    ].filter(Boolean).join(" · ");

    if (meta) {
        body.append(element("p", "meta", meta));
    }

    if (description) {
        body.append(element("p", "", description));
    }

    if (details) {
        const expandable = element("details");

        expandable.append(
            element(
                "summary",
                "",
                state.language === "es"
                    ? "Más detalles"
                    : "More details"
            ),
            element("p", "", details)
        );

        body.append(expandable);
    }

    if (item.technologies?.length) {
        body.append(createTags(item.technologies));
    }

    if (item.url) {
        const link = createLink(
            state.language === "es"
                ? "Ver más ↗"
                : "Learn more ↗",
            item.url,
            "card-link"
        );

        if (link) body.append(link);
    }

    card.append(body);

    return card;
}

function renderCards(section, items = []) {
    const container = $(`#${section}-content`);

    container.replaceChildren();

    items.forEach((item) => {
        container.append(createCard(item, section));
    });

    $(`#${section}`).hidden = items.length === 0;
}

function renderLinks(selector, links = []) {
    const container = $(selector);

    container.replaceChildren();

    links.forEach((item) => {
        const link = createLink(item.label, item.url);

        if (link) container.append(link);
    });
}

/* ==========================================
   PAGE RENDERING
========================================== */

export function render() {
    if (!state.data) return;

    const data = state.data;
    const profile = data.profile;

    document.documentElement.lang = state.language;
    document.documentElement.dataset.theme = state.theme;

   $("#resume-link").href =
    `resume.html?lang=${state.language}`;

    document.title =
        `${profile.name} | Engineering Portfolio`;

    $("#profile-name").textContent = profile.name;

    $("#profile-title").textContent =
        translate(profile.title);

    $("#profile-description").textContent =
        translate(profile.description);

    $("#profile-location").textContent = profile.location;

    $("#about-content").textContent =
        translate(data.about);

    const profileImage = $("#profile-image");
    const initials = $("#profile-initials");

    initials.textContent = profile.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join("");

    profileImage.alt = profile.name;

    const imageURL = safeURL(profile.image, true);

    profileImage.hidden = !imageURL;
    initials.hidden = Boolean(imageURL);

    if (imageURL) {
        profileImage.src = imageURL;
    } else {
        profileImage.removeAttribute("src");
    }

    profileImage.onerror = () => {
        profileImage.hidden = true;
        initials.hidden = false;
    };

    renderLinks("#profile-links", profile.links);

    const sections = [
        "experience",
        "education",
        "projects",
        "leadership",
        "skills",
        "publications"
    ];

    sections.forEach(section => {
        renderCards(section, data[section]);
    });

    renderLinks("#contact-content", data.contact);

    document.querySelectorAll("[data-en][data-es]")
        .forEach(node => {
            node.textContent = node.dataset[state.language];
        });

    $("#language-button").textContent =
        state.language === "en" ? "ES" : "EN";

    $("#theme-button").textContent =
        state.theme === "light" ? "☾" : "☀";

    $("#year").textContent = new Date().getFullYear();
}

/* ==========================================
   INTERFACE CONTROLS
========================================== */

$("#language-button").addEventListener("click", () => {
    state.language =
        state.language === "en" ? "es" : "en";

    localStorage.setItem(
        "portfolio-language",
        state.language
    );

    const url = new URL(location.href);

    url.searchParams.set("lang", state.language);

    history.replaceState(null, "", url);

    render();
});

$("#theme-button").addEventListener("click", () => {
    state.theme =
        state.theme === "light" ? "dark" : "light";

    localStorage.setItem(
        "portfolio-theme",
        state.theme
    );

    render();
});

function closeMenu() {
    $("#navigation").classList.remove("open");
    $("#menu-button").setAttribute("aria-expanded", "false");
}

$("#menu-button").addEventListener("click", () => {
    const isOpen = $("#navigation").classList.toggle("open");

    $("#menu-button").setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll("#navigation a")
    .forEach(link => {
        link.addEventListener("click", closeMenu);
    });

/* ==========================================
   INITIALIZATION
========================================== */

export const ready = (async () => {
    try {
        const response = await fetch("data/profile.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("No se pudo cargar profile.json");
        }

        state.data = await response.json();
        state.baseline = JSON.stringify(state.data);

        render();

        return true;

    } catch (error) {
        $("#load-status").textContent =
            `Error: ${error.message}`;

        console.error(error);

        return false;
    }
})();
