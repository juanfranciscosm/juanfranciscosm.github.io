
import {
    $,
    state,
    element,
    translate,
    render,
    ready
} from "./main.js";

/* ==========================================
   CONFIGURATION
========================================== */

const REPOSITORY =
    "juanfranciscosm/juanfranciscosm.github.io";

const BRANCH = "main";

const DATA_PATH = "data/profile.json";

const API_URL =
    `https://api.github.com/repos/${REPOSITORY}/contents/${DATA_PATH}`;

const panel = $("#editor-panel");
const fields = $("#editor-fields");
const sectionSelect = $("#editor-section");
const status = $("#editor-status");

let publishing = false;

const labels = {
    name: "Nombre",
    title: "Título",
    description: "Descripción",
    location: "Ubicación",
    organization: "Organización",
    period: "Periodo",
    details: "Detalles",
    technologies: "Tecnologías o competencias",
    image: "Imagen",
    url: "Enlace",
    label: "Nombre del enlace",
    links: "Enlaces"
};

/* ==========================================
   DATA TEMPLATES
========================================== */

function newEntry() {
    return {
        title: {
            en: "New entry",
            es: "Nueva entrada"
        },
        organization: "",
        period: "",
        description: {
            en: "",
            es: ""
        },
        details: {
            en: "",
            es: ""
        },
        technologies: [],
        image: "",
        url: ""
    };
}

function newSkill() {
    return {
        title: {
            en: "New category",
            es: "Nueva categoría"
        },
        technologies: []
    };
}

function newLink() {
    return {
        label: "New link",
        url: ""
    };
}

function setStatus(message) {
    status.textContent = message;
}

function changed() {
    state.dirty =
        JSON.stringify(state.data) !== state.baseline;

    render();

    setStatus(
        state.dirty
            ? "Tienes cambios sin publicar."
            : "No hay cambios pendientes."
    );
}

/* ==========================================
   FORM COMPONENTS
========================================== */

function createButton(text, action, className = "") {
    const button = element("button", className, text);

    button.type = "button";

    button.addEventListener("click", action);

    return button;
}

function createInput(parent, labelText, value, callback, multiline) {
    const label = element("label", "", labelText);

    const input = element(
        multiline ? "textarea" : "input"
    );

    if (!multiline) input.type = "text";

    input.value = value || "";

    input.addEventListener("input", () => {
        callback(input.value);
        changed();
    });

    label.append(input);
    parent.append(label);

    return input;
}

function createBilingualFields(parent, label, object) {
    createInput(
        parent,
        `${label} — English`,
        object.en,
        value => object.en = value,
        label !== "Título"
    );

    createInput(
        parent,
        `${label} — Español`,
        object.es,
        value => object.es = value,
        label !== "Título"
    );
}

/* ==========================================
   IMAGE UPLOAD
========================================== */

function createImageEditor(parent, object) {
    const label = element("label", "", "Subir imagen");

    const fileInput = element("input");

    fileInput.type = "file";
    fileInput.accept = "image/jpeg,image/png,image/webp";

    label.append(fileInput);
    parent.append(label);

    fileInput.addEventListener("change", async () => {
        const file = fileInput.files[0];

        if (!file) return;

        try {
            if (!["image/jpeg", "image/png", "image/webp"]
                .includes(file.type)) {
                throw new Error("Formato no admitido.");
            }

            if (file.size > 10 * 1024 * 1024) {
                throw new Error("La imagen debe pesar menos de 10 MB.");
            }

            const bitmap = await createImageBitmap(file);

            const scale = Math.min(
                1,
                1000 / Math.max(bitmap.width, bitmap.height)
            );

            const canvas = document.createElement("canvas");

            canvas.width = Math.max(
                1,
                Math.round(bitmap.width * scale)
            );

            canvas.height = Math.max(
                1,
                Math.round(bitmap.height * scale)
            );

            const context = canvas.getContext("2d");

            context.fillStyle = "#ffffff";

            context.fillRect(
                0, 0, canvas.width, canvas.height
            );

            context.drawImage(
                bitmap, 0, 0, canvas.width, canvas.height
            );

            bitmap.close();

            object.image = canvas.toDataURL("image/jpeg", 0.78);

            changed();
            renderEditor();

        } catch (error) {
            setStatus(error.message);
        }
    });

    createInput(
        parent,
        "Ruta o URL de imagen",
        object.image.startsWith("data:")
            ? ""
            : object.image,
        value => object.image = value,
        false
    );

    parent.append(
        createButton("Quitar imagen", () => {
            object.image = "";

            changed();
            renderEditor();
        }, "danger")
    );
}

/* ==========================================
   DYNAMIC OBJECT EDITOR
========================================== */

function editObject(object, parent) {
    Object.entries(object).forEach(([key, value]) => {

        const label = labels[key] || key;

        if (key === "image") {
            createImageEditor(parent, object);

            return;
        }

        if (key === "links" && Array.isArray(value)) {
            editCollection(
                value,
                parent,
                newLink,
                "enlace"
            );

            return;
        }

        if (key === "technologies") {
            createInput(
                parent,
                "Tecnologías separadas por comas",
                value.join(", "),
                text => {
                    object[key] = text.split(",")
                        .map(item => item.trim())
                        .filter(Boolean);
                },
                true
            );

            return;
        }

        if (
            value &&
            typeof value === "object" &&
            "en" in value &&
            "es" in value
        ) {
            createBilingualFields(parent, label, value);

            return;
        }

        if (typeof value === "string") {
            createInput(
                parent,
                label,
                value,
                text => object[key] = text,
                key === "description" || key === "details"
            );
        }
    });
}

/* ==========================================
   COLLECTION MANAGEMENT
========================================== */

function editCollection(
    collection,
    parent,
    factory,
    itemName = "elemento",
    openIndex = -1
) {
    collection.forEach((item, index) => {

        const wrapper = element("details", "editor-item");

        wrapper.open =
            index === openIndex || collection.length === 1;

        wrapper.append(
            element(
                "summary",
                "",
                translate(item.title)
                    || item.label
                    || `Elemento ${index + 1}`
            )
        );

        editObject(item, wrapper);

        const actions = element("div", "editor-actions");

        const up = createButton("↑ Subir", () => {
            if (index === 0) return;

            [collection[index - 1], collection[index]] =
                [collection[index], collection[index - 1]];

            changed();
            renderEditor(index - 1);
        });

        up.disabled = index === 0;

        const down = createButton("↓ Bajar", () => {
            if (index === collection.length - 1) return;

            [collection[index + 1], collection[index]] =
                [collection[index], collection[index + 1]];

            changed();
            renderEditor(index + 1);
        });

        down.disabled = index === collection.length - 1;

        const remove = createButton("Eliminar", () => {

            if (!window.confirm("¿Eliminar este elemento?")) {
                return;
            }

            collection.splice(index, 1);

            changed();
            renderEditor();

        }, "danger");

        actions.append(up, down, remove);

        wrapper.append(actions);
        parent.append(wrapper);
    });

    parent.append(
        createButton(`+ Agregar ${itemName}`, () => {
            collection.push(factory());

            changed();
            renderEditor(collection.length - 1);

        }, "editor-add")
    );
}

function renderEditor(openIndex = -1) {
    fields.replaceChildren();

    const section = sectionSelect.value;
    const data = state.data;

    if (section === "profile") {
        editObject(data.profile, fields);

    } else if (section === "about") {
        createBilingualFields(
            fields,
            "Sobre mí",
            data.about
        );

    } else if (section === "skills") {
        editCollection(
            data.skills, fields, newSkill,
            "categoría", openIndex
        );

    } else if (section === "contact") {
        editCollection(
            data.contact, fields, newLink,
            "enlace", openIndex
        );

    } else {
        editCollection(
            data[section], fields, newEntry,
            section === "projects"
                ? "proyecto"
                : "elemento",
            openIndex
        );
    }
}

/* ==========================================
   EDITOR CONTROLS
========================================== */

function openEditor() {
    if (!state.data) return;

    panel.hidden = false;

    document.body.classList.add("editor-open");

    renderEditor();

    setStatus(
        state.dirty
            ? "Tienes cambios sin publicar."
            : "Modo edición activo."
    );

    sectionSelect.focus();
}

function closeEditor() {
    if (publishing) return;

    panel.hidden = true;

    document.body.classList.remove("editor-open");

    $("#github-token").value = "";

    $("#open-editor").focus();
}

$("#open-editor").addEventListener("click", openEditor);
$("#close-editor").addEventListener("click", closeEditor);

sectionSelect.addEventListener("change", () => {

    renderEditor();

    const section = sectionSelect.value === "profile"
        ? "home"
        : sectionSelect.value;

    const target = document.getElementById(section);

    if (target && !target.hidden) {
        target.scrollIntoView({
            behavior: "smooth"
        });
    }
});

$("#reset-button").addEventListener("click", () => {

    if (!window.confirm("¿Descartar los cambios sin publicar?")) {
        return;
    }

    state.data = JSON.parse(state.baseline);
    state.dirty = false;

    render();
    renderEditor();

    setStatus("Cambios descartados.");
});

/* ==========================================
   BASE64 ENCODING
========================================== */

function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);

    const parts = [];

    for (let i = 0; i < bytes.length; i += 16384) {
        parts.push(
            String.fromCharCode(
                ...bytes.subarray(i, i + 16384)
            )
        );
    }

    return btoa(parts.join(""));
}

function decodeBase64(text) {
    const binary = atob(text.replace(/\s/g, ""));

    const bytes = Uint8Array.from(
        binary,
        character => character.charCodeAt(0)
    );

    return new TextDecoder().decode(bytes);
}

/* ==========================================
   GITHUB PUBLISHING
========================================== */

$("#publish-button").addEventListener("click", async () => {

    if (publishing || !state.data) return;

    if (!state.dirty) {
        setStatus("No hay cambios para publicar.");

        return;
    }

    let token = $("#github-token").value.trim();

    if (!token) {
        setStatus("Introduce tu token de GitHub.");

        return;
    }

    if (!window.confirm("¿Publicar los cambios en tu portafolio?")) {
        return;
    }

    $("#github-token").value = "";

    publishing = true;

    fields.disabled = true;
    sectionSelect.disabled = true;
    $("#publish-button").disabled = true;
    $("#reset-button").disabled = true;

    try {
        const json = JSON.stringify(state.data, null, 4) + "\n";

        if (new TextEncoder().encode(json).length > 900000) {
            throw new Error(
                "El contenido supera 900 KB. Reduce las imágenes o utiliza rutas de assets/images."
            );
        }

        const headers = {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28"
        };

        setStatus("Comprobando la versión del repositorio...");

        const response = await fetch(
            `${API_URL}?ref=${BRANCH}`,
            {
                headers,
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error(
                `GitHub no permitió leer el archivo: ${response.status}`
            );
        }

        const current = await response.json();

        const remoteData = JSON.parse(
            decodeBase64(current.content)
        );

        if (JSON.stringify(remoteData) !== state.baseline) {
            throw new Error(
                "El repositorio contiene cambios más recientes. No se sobrescribió el archivo."
            );
        }

        setStatus("Publicando cambios...");

        const update = await fetch(API_URL, {
            method: "PUT",
            headers: {
                ...headers,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: "Update portfolio content",
                content: encodeBase64(json),
                sha: current.sha,
                branch: BRANCH
            })
        });

        if (!update.ok) {
            throw new Error(
                `GitHub rechazó la publicación: ${update.status}`
            );
        }

        state.baseline = JSON.stringify(state.data);
        state.dirty = false;

        setStatus(
            "Cambios guardados en GitHub. Se mostrarán públicamente cuando termine el despliegue."
        );

    } catch (error) {
        setStatus(error.message);

    } finally {
        token = "";
        publishing = false;

        fields.disabled = false;
        sectionSelect.disabled = false;
        $("#publish-button").disabled = false;
        $("#reset-button").disabled = false;
    }
});

/* ==========================================
   INITIALIZATION
========================================== */

const loaded = await ready;

if (loaded) {

    const params = new URLSearchParams(location.search);

    if (params.get("edit") === "1") {
        openEditor();
    }
}

window.addEventListener("beforeunload", event => {

    if (state.dirty) {
        event.preventDefault();
        event.returnValue = "";
    }
});

