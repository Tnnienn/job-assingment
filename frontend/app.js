const API_BASE_URL = (() => {
    const backendFromBody = document.body?.dataset?.backendUrl;
    if (backendFromBody) {
        return backendFromBody.replace(/\/$/, "") + "/api/pets";
    }

    const defaultPort = "8080";
    if (window.location.protocol === "file:") {
        return `http://localhost:${defaultPort}/api/pets`;
    }

    const protocol = window.location.protocol;
    const host = window.location.hostname || "localhost";
    return `${protocol}//${host}:${defaultPort}/api/pets`;
})();

const state = {
    pets: [],
    editingPetId: null,
};

const tableBody = document.getElementById("pets-table-body");
const addButton = document.getElementById("add-pet-button");
const modal = document.getElementById("pet-modal");
const form = document.getElementById("pet-form");
const formError = document.getElementById("form-error");
const cancelButton = document.getElementById("modal-cancel");
const closeButton = document.getElementById("modal-close");
const modalTitle = document.getElementById("modal-title");
const hiddenIdInput = form?.querySelector('input[name="petId"]');

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function setTableMessage(message) {
    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="empty">${escapeHtml(message)}</td>
        </tr>
    `;
}

function renderPets(pets) {
    if (!Array.isArray(pets) || pets.length === 0) {
        setTableMessage("No pets found. Use “+ Add Pet” to create one.");
        return;
    }

    const rows = pets.map((pet) => {
        const safeName = escapeHtml(pet.name);
        const safeSpecies = escapeHtml(pet.species);
        const safeOwner = escapeHtml(pet.ownerName ?? "");
        const editLabel = `Edit ${pet.name || "pet"}`;
        const ageDisplay =
            pet.age === null || pet.age === undefined
                ? "—"
                : escapeHtml(String(pet.age));

        return `
            <tr>
                <td>${safeName}</td>
                <td>${safeSpecies}</td>
                <td>${ageDisplay}</td>
                <td>${safeOwner}</td>
                <td class="actions">
                    <button type="button" class="icon" data-edit-id="${
                        pet.id
                    }" title="${escapeHtml(
            editLabel
        )}" aria-label="${escapeHtml(editLabel)}">&#9881;</button>
                    <button type="button" class="danger" data-delete-id="${
                        pet.id
                    }">Delete</button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = rows.join("");
}

async function loadPets() {
    setTableMessage("Loading pets…");

    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) {
            throw new Error(`Failed to load pets (status ${response.status})`);
        }
        const pets = await response.json();
        state.pets = Array.isArray(pets) ? pets : [];
        renderPets(state.pets);
    } catch (error) {
        console.error(error);
        setTableMessage(
            "Unable to load pets. Check if the backend is running."
        );
    }
}

function openModal(mode, pet) {
    if (!form) return;

    form.reset();
    clearFormError();

    state.editingPetId =
        mode === "edit" && pet?.id !== undefined ? Number(pet.id) : null;

    if (hiddenIdInput) {
        hiddenIdInput.value = state.editingPetId ?? "";
    }

    if (mode === "edit" && pet) {
        const nameField = form.elements.namedItem("name");
        const speciesField = form.elements.namedItem("species");
        const ageField = form.elements.namedItem("age");
        const ownerField = form.elements.namedItem("ownerName");

        if (nameField && "value" in nameField) nameField.value = pet.name ?? "";
        if (speciesField && "value" in speciesField)
            speciesField.value = pet.species ?? "";
        if (ageField && "value" in ageField) ageField.value = pet.age ?? "";
        if (ownerField && "value" in ownerField)
            ownerField.value = pet.ownerName ?? "";
    }

    if (modalTitle) {
        modalTitle.textContent =
            mode === "edit" ? `Edit ${pet?.name ?? "Pet"}` : "Add a Pet";
    }

    form.dataset.mode = mode;

    if (typeof modal?.showModal === "function") {
        modal.showModal();
    } else {
        modal?.setAttribute("open", "");
    }

    const firstInput = form.querySelector('input[name="name"]');
    firstInput?.focus();
    if (mode === "edit") {
        firstInput?.select();
    }
}

function closeModal() {
    clearFormError();
    form?.reset();
    state.editingPetId = null;
    if (hiddenIdInput) {
        hiddenIdInput.value = "";
    }
    if (form) {
        form.dataset.mode = "create";
    }
    if (modal?.open) {
        modal.close();
    } else {
        modal?.removeAttribute("open");
    }
}

function clearFormError() {
    if (formError) {
        formError.textContent = "";
        formError.hidden = true;
    }
}

function showFormError(message) {
    if (!formError) return;
    formError.textContent = message;
    formError.hidden = false;
}

async function handleSubmit(event) {
    event.preventDefault();
    clearFormError();

    const formData = new FormData(form);
    const rawAge = formData.get("age");
    const ageValue = rawAge !== null && rawAge !== "" ? Number(rawAge) : null;
    const isEdit = form.dataset.mode === "edit" && state.editingPetId !== null;

    const payload = {
        name: formData.get("name")?.trim(),
        species: formData.get("species")?.trim(),
        age: ageValue,
        ownerName: formData.get("ownerName")?.trim() || null,
    };

    if (
        !payload.name ||
        !payload.species ||
        ageValue === null ||
        Number.isNaN(ageValue) ||
        ageValue < 0
    ) {
        showFormError("Please fill in name, species, and a non-negative age.");
        return;
    }

    payload.age = Math.trunc(ageValue);

    toggleFormDisabled(true);

    try {
        const response = await fetch(
            isEdit ? `${API_BASE_URL}/${state.editingPetId}` : API_BASE_URL,
            {
                method: isEdit ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            }
        );

        if (!response.ok) {
            const details = await parseErrorResponse(response);
            throw new Error(
                details ||
                    (isEdit ? "Unable to update pet." : "Unable to create pet.")
            );
        }

        closeModal();
        await loadPets();
    } catch (error) {
        console.error(error);
        showFormError(
            error.message ||
                (isEdit ? "Unable to update pet." : "Unable to create pet.")
        );
    } finally {
        toggleFormDisabled(false);
    }
}

async function handleDeletePet(id, petName, triggerButton) {
    if (!id) return;
    const confirmed = window.confirm(`Remove ${petName || "this pet"}?`);
    if (!confirmed) return;

    triggerButton.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            const details = await parseErrorResponse(response);
            throw new Error(details || "Unable to delete pet.");
        }
        await loadPets();
    } catch (error) {
        console.error(error);
        window.alert(error.message || "Unable to delete pet.");
    } finally {
        triggerButton.disabled = false;
    }
}

function toggleFormDisabled(disabled) {
    const elements = form.querySelectorAll("input, button");
    elements.forEach((el) => {
        el.disabled = disabled;
    });
}

async function parseErrorResponse(response) {
    if (response.status === 204) {
        return null;
    }
    try {
        const data = await response.json();
        return data?.message || data?.error;
    } catch (error) {
        return null;
    }
}

addButton?.addEventListener("click", () => openModal("create"));
closeButton?.addEventListener("click", closeModal);
cancelButton?.addEventListener("click", closeModal);

modal?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeModal();
});

form?.addEventListener("submit", handleSubmit);

tableBody?.addEventListener("click", (event) => {
    const editButton = event.target.closest("button[data-edit-id]");
    if (editButton) {
        const idValue = editButton.getAttribute("data-edit-id");
        const petId = idValue !== null ? Number(idValue) : null;
        if (petId !== null && !Number.isNaN(petId)) {
            const pet = state.pets.find((item) => item.id === petId);
            if (pet) {
                openModal("edit", pet);
            }
        }
        return;
    }

    const deleteButton = event.target.closest("button[data-delete-id]");
    if (deleteButton) {
        const idValue = deleteButton.getAttribute("data-delete-id");
        const petId = idValue !== null ? Number(idValue) : null;
        if (petId !== null && !Number.isNaN(petId)) {
            const pet = state.pets.find((item) => item.id === petId);
            handleDeletePet(petId, pet?.name ?? "", deleteButton);
        }
    }
});

loadPets();
