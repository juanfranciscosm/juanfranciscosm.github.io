
/* ==========================================
   APPLICATION STATE
========================================== */

const params = new URLSearchParams(
    window.location.search
);

let language =
    ["en", "es"].includes(params.get("lang"))
        ? params.get("lang")
        : localStorage.getItem("portfolio-language") === "es"
            ? "es"
            : "en";

let theme =
    localStorage.getItem("portfolio-theme") === "light"
        ? "light"
        : "dark";

/* ==========================================
   DOM ELEMENTS
========================================== */

const languageButton =
    document.getElementById("language-button");

const themeButton =
    document.getElementById("theme-button");

const menuButton =
    document.getElementById("menu-button");

const navigation =
    document.getElementById("navigation");

/* ==========================================
   LANGUAGE MANAGEMENT
========================================== */

function applyLanguage() {

    document.documentElement.lang = language;

    document.querySelectorAll("[data-en][data-es]")
        .forEach(element => {

            element.textContent =
                element.dataset[language];

        });

    languageButton.textContent =
        language === "en" ? "ES" : "EN";

    languageButton.setAttribute(
        "aria-label",
        language === "en"
            ? "Change language to Spanish"
            : "Cambiar idioma a inglés"
    );

    document.title =
        language === "en"
            ? "Resume | Juan Francisco Sánchez"
            : "Currículum | Juan Francisco Sánchez";

    document.getElementById("resume-viewer").title =
        language === "en"
            ? "Professional resume"
            : "Currículum profesional";

    document.querySelectorAll("[data-section]")
        .forEach(link => {

            link.href =
                `index.html?lang=${language}#${link.dataset.section}`;

        });

    document.querySelector(".resume-link").href =
        `resume.html?lang=${language}`;

}

languageButton.addEventListener("click", () => {

    language = language === "en" ? "es" : "en";

    localStorage.setItem(
        "portfolio-language",
        language
    );

    const url = new URL(window.location.href);

    url.searchParams.set("lang", language);

    history.replaceState(null, "", url);

    applyLanguage();

});

/* ==========================================
   THEME MANAGEMENT
========================================== */

function applyTheme() {

    document.documentElement.dataset.theme = theme;

    themeButton.textContent =
        theme === "dark" ? "☀" : "☾";

    themeButton.setAttribute(
        "aria-label",
        theme === "dark"
            ? "Activate light mode"
            : "Activate dark mode"
    );

}

themeButton.addEventListener("click", () => {

    theme = theme === "dark" ? "light" : "dark";

    localStorage.setItem(
        "portfolio-theme",
        theme
    );

    applyTheme();

});

/* ==========================================
   MOBILE NAVIGATION
========================================== */

function closeMenu() {

    navigation.classList.remove("open");

    menuButton.setAttribute(
        "aria-expanded",
        "false"
    );

}

menuButton.addEventListener("click", () => {

    const isOpen =
        navigation.classList.toggle("open");

    menuButton.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

});

navigation.querySelectorAll("a")
    .forEach(link => {

        link.addEventListener("click", closeMenu);

    });

/* ==========================================
   INITIALIZATION
========================================== */

document.getElementById("year").textContent =
    new Date().getFullYear();

applyLanguage();
applyTheme();
