const API_BASE_URL = (() => {
    const backendFromBody = document.body?.dataset?.backendUrl;
    if (backendFromBody) {
        return backendFromBody.replace(/\/$/, '') + '/api/pets';
    }

    const defaultPort = '8080';
    if (window.location.protocol === 'file:') {
        return `http://localhost:${defaultPort}/api/pets`;
    }

    const protocol = window.location.protocol;
    const host = window.location.hostname || 'localhost';
    return `${protocol}//${host}:${defaultPort}/api/pets`;
})();

const state = {
    pets: [],
};

const tableBody = document.getElementById('pets-table-body');
const addButton = document.getElementById('add-pet-button');
const modal = document.getElementById('pet-modal');
const form = document.getElementById('pet-form');
const formError = document.getElementById('form-error');
const cancelButton = document.getElementById('modal-cancel');
const closeButton = document.getElementById('modal-close');

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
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
        setTableMessage('No pets found. Use “+ Add Pet” to create one.');
        return;
    }

    const rows = pets.map((pet) => {
        const ageDisplay = pet.age === null || pet.age === undefined ? '—' : escapeHtml(pet.age);
        return `
            <tr>
                <td>${escapeHtml(pet.name)}</td>
                <td>${escapeHtml(pet.species)}</td>
                <td>${ageDisplay}</td>
                <td>${escapeHtml(pet.ownerName ?? '')}</td>
                <td class="actions">
                    <button type="button" class="danger" data-delete-id="${pet.id}" data-pet-name="${escapeHtml(pet.name)}">Delete</button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = rows.join('');
}

async function loadPets() {
    setTableMessage('Loading pets…');

    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) {
            throw new Error(`Failed to load pets (status ${response.status})`);
        }
        const pets = await response.json();
        state.pets = pets;
        renderPets(pets);
    } catch (error) {
        console.error(error);
        setTableMessage('Unable to load pets. Check if the backend is running.');
    }
}

function openModal() {
    form.reset();
    clearFormError();
    if (typeof modal.showModal === 'function') {
        modal.showModal();
    } else {
        modal.setAttribute('open', '');
    }
    const firstInput = form.querySelector('input[name="name"]');
    firstInput?.focus();
}

function closeModal() {
    clearFormError();
    if (modal.open) {
        modal.close();
    } else {
        modal.removeAttribute('open');
    }
}

function clearFormError() {
    if (formError) {
        formError.textContent = '';
        formError.hidden = true;
    }
}

function showFormError(message) {
    if (!formError) return;
    formError.textContent = message;
    formError.hidden = false;
}

async function handleCreatePet(event) {
    event.preventDefault();
    clearFormError();

    const formData = new FormData(form);
    const rawAge = formData.get('age');
    const payload = {
        name: formData.get('name')?.trim(),
        species: formData.get('species')?.trim(),
        age: rawAge !== null && rawAge !== '' ? Number(rawAge) : null,
        ownerName: formData.get('ownerName')?.trim() || null,
    };

    if (!payload.name || !payload.species || payload.age === null || Number.isNaN(payload.age) || payload.age < 0) {
        showFormError('Please fill in name, species, and a non-negative age.');
        return;
    }

    payload.age = Math.trunc(payload.age);

    toggleFormDisabled(true);

    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const details = await parseErrorResponse(response);
            throw new Error(details || 'Unable to create pet.');
        }

        closeModal();
        await loadPets();
    } catch (error) {
        console.error(error);
        showFormError(error.message || 'Unable to create pet.');
    } finally {
        toggleFormDisabled(false);
    }
}

async function handleDeletePet(id, name, triggerButton) {
    if (!id) return;
    const confirmed = window.confirm(`Remove ${name || 'this pet'}?`);
    if (!confirmed) return;

    triggerButton.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/${id}/delete`, {
            method: 'POST',
        });
        if (!response.ok) {
            const details = await parseErrorResponse(response);
            throw new Error(details || 'Unable to delete pet.');
        }
        await loadPets();
    } catch (error) {
        console.error(error);
        window.alert(error.message || 'Unable to delete pet.');
    } finally {
        triggerButton.disabled = false;
    }
}

function toggleFormDisabled(disabled) {
    const elements = form.querySelectorAll('input, button');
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

addButton?.addEventListener('click', openModal);
closeButton?.addEventListener('click', closeModal);
cancelButton?.addEventListener('click', closeModal);

modal?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal();
});

form?.addEventListener('submit', handleCreatePet);

tableBody?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-delete-id]');
    if (!button) return;

    const petId = button.getAttribute('data-delete-id');
    const petName = button.getAttribute('data-pet-name');
    handleDeletePet(petId, petName, button);
});

loadPets();
