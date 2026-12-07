const form = document.querySelector("#tour-form");

if (form) {
    const nameInput = document.querySelector("#client-name");
    const phoneInput = document.querySelector("#client-phone");
    const dateInput = document.querySelector("#travel-date");
    const agreementCheckbox = document.querySelector("#agreement");
    const formStatus = document.querySelector("#form-status");

    function validateName() {
        const errorElem = document.querySelector("#name-error");
        if (nameInput.value.trim().length < 2) {
            errorElem.textContent = "Имя должно содержать минимум 2 символа";
            nameInput.classList.add("form__input--error");
            return false;
        }
        errorElem.textContent = "";
        nameInput.classList.remove("form__input--error");
        return true;
    }

    function validatePhone() {
        const errorElem = document.querySelector("#phone-error");
        const phoneRegex = /^\+?[0-9]{11}$/;
        if (!phoneRegex.test(phoneInput.value.trim())) {
            errorElem.textContent = "Введите корректный номер";
            phoneInput.classList.add("form__input--error");
            return false;
        }
        errorElem.textContent = "";
        phoneInput.classList.remove("form__input--error");
        return true;
    }

    if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    }

    function validateDate() {
    const errorElem = document.querySelector("#date-error");
    const today = new Date().toISOString().split("T")[0];

    if (!dateInput.value) {
        errorElem.textContent = "Пожалуйста, выберите дату";
        dateInput.classList.add("form__input--error");
        return false;
    }

    if (dateInput.value < today) {
        errorElem.textContent = "машинами в прошлое не торгуем!";
        dateInput.classList.add("form__input--error");
        return false;
    }

        errorElem.textContent = "";
        dateInput.classList.remove("form__input--error");
        return true;
    }

    function validateAgreement() {
        const errorElem = document.querySelector("#agreement-error");
        if (!agreementCheckbox.checked) {
            errorElem.textContent = "Необходимо дать согласие";
            return false;
        }
        errorElem.textContent = "";
        return true;
    }

    nameInput.addEventListener("input", validateName);
    phoneInput.addEventListener("input", validatePhone);
    dateInput.addEventListener("change", validateDate);
    agreementCheckbox.addEventListener("change", validateAgreement);

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const isNameValid = validateName();
        const isPhoneValid = validatePhone();
        const isDateValid = validateDate();
        const isAgreementValid = validateAgreement();

        if (isNameValid && isPhoneValid && isDateValid && isAgreementValid) {
            const formData = {
                clientName: nameInput.value.trim(),
                phone: phoneInput.value.trim(),
                travelDate: dateInput.value,
                agreement: agreementCheckbox.checked
            };

            try {
                const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                });

                if (!response.ok) {
                    throw new Error(`Ошибка сервера: ${response.status}`);
                }

                formStatus.className = "status-message status-message--success";
                formStatus.textContent = "Заявка успешно отправлена на сервер!";
                form.reset();
            } catch (error) {
                formStatus.className = "status-message status-message--error";
                formStatus.textContent = `Не удалось отправить заявку: ${error.message}`;
            }
        }
    });
}

const toursTableBody = document.querySelector("#tours-table-body");
const tableStatus = document.querySelector("#table-status");

async function fetchTours() {
    if (!toursTableBody) return;

    try {
        tableStatus.textContent = "Обновление данных с сервера...";
        tableStatus.className = "status-message";

        const response = await fetch("db.json");

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const data = await response.json();
        renderTable(data.tours);

        tableStatus.textContent = `Данные актуальны на ${new Date().toLocaleTimeString()}`;
        tableStatus.className = "status-message status-message--success";
    } catch (error) {
        tableStatus.textContent = `Ошибка загрузки туров: ${error.message}. Повторная попытка через 5 мин.`;
        tableStatus.className = "status-message status-message--error";
        console.error("Ошибка при получении туров:", error);
    }
}

function renderTable(tours) {
    toursTableBody.innerHTML = "";

    tours.forEach(tour => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="table__cell table__cell--left">${tour.country}</td>
            <td class="table__cell table__cell--center">${tour.duration}</td>
            <td class="table__cell table__cell--right">${tour.price}</td>
        `;
        toursTableBody.appendChild(row);
    });
}

if (toursTableBody) {
    fetchTours();

    const FIVE_MINUTES = 5 * 60 * 1000;
    setInterval(fetchTours, FIVE_MINUTES);
}