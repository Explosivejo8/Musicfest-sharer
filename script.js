
// Mobile navigation

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");

if (menuButton && navigation) {
    menuButton.addEventListener("click", function() {
        const isOpen = navigation.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navigation.querySelectorAll("a").forEach(function(link) {
        link.addEventListener("click", function() {
            navigation.classList.remove("open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation");
        });
    });
}

// Dynamic ticket pricing

// Prices are adjusted by booking location, time of day, and date.
const ticketPrices = {
    standard: 50,
    vip: 75,
    group: 175
};

const festivalDate = new Date("2027-08-15T23:59:59");

const ticketType = document.getElementById("ticketType");
const locationSelect = document.getElementById("customerLocation");
const quantityInput = document.getElementById("ticketQuantity");

const decreaseButton = document.getElementById("decreaseQuantity");
const increaseButton = document.getElementById("increaseQuantity");

const finalPrice = document.getElementById("finalPrice");
const priceBreakdown = document.getElementById("priceBreakdown");


function calculatePrice() {
    // The calculator is not present on every page.
    if (
        !ticketType ||
        !locationSelect ||
        !quantityInput ||
        !finalPrice ||
        !priceBreakdown
    ) {
        return;
    }

    let price = ticketPrices[ticketType.value];
    if (price === undefined) {
        return;
    }

    let explanation = "Base ticket price: £" + price.toFixed(2);

    if (locationSelect.value === "international") {
        price += 10;
        explanation += "<br>International surcharge: +£10.00";
    }

    const currentHour = new Date().getHours();
    if (currentHour < 6) {
        price *= 0.90;
        explanation += "<br>Early morning discount: -10%";
    } else if (currentHour < 12) {
        price *= 0.95;
        explanation += "<br>Morning discount: -5%";
    } else if (currentHour >= 18) {
        price *= 1.05;
        explanation += "<br>Evening surcharge: +5%";
    }

    const today = new Date();
    const daysUntilFestival =
        (festivalDate - today) / (1000 * 60 * 60 * 24);
    if (daysUntilFestival >= 0 && daysUntilFestival < 30) {
        price *= 1.20;
        explanation += "<br>Last-minute pricing: +20%";
    } else if (daysUntilFestival >= 30 && daysUntilFestival <= 90) {
        price *= 1.10;
        explanation += "<br>Late booking pricing: +10%";
    }

    const quantity = Number(quantityInput.value);
    const total = price * quantity;
    // Each group ticket covers four people.
    const people = ticketType.value === "group" ? quantity * 4 : quantity;
    explanation += "<br>Price per ticket: £" + price.toFixed(2);
    explanation += "<br>Number of tickets: " + quantity;
    if (ticketType.value === "group") {
        explanation += "<br>Number of people: " + people;
    }

    priceBreakdown.innerHTML = explanation;
    finalPrice.textContent = "£" + total.toFixed(2);
}

if (
    ticketType &&
    locationSelect &&
    quantityInput &&
    decreaseButton &&
    increaseButton &&
    finalPrice &&
    priceBreakdown
) {
    // Keep ticket quantity within the calculator's 1-10 limit.
    function changeQuantity(amount) {
        const quantity = Number(quantityInput.value) + amount;
        if (quantity >= 1 && quantity <= 10) {
            quantityInput.value = quantity;
            calculatePrice();
        }
    }

    decreaseButton.addEventListener("click", function() {
        changeQuantity(-1);
    });

    increaseButton.addEventListener("click", function() {
        changeQuantity(1);
    });

    ticketType.addEventListener("change", calculatePrice);
    locationSelect.addEventListener("change", calculatePrice);
    calculatePrice();
}

// Booking pop-up and form validation

const bookingDialog = document.getElementById("bookingDialog");
const bookingForm = document.getElementById("bookingForm");

const bookingButtons = document.querySelectorAll(".ticket-button");

const closeBooking = document.getElementById("closeBooking");
const finishBooking = document.getElementById("finishBooking");

const bookingTicketType = document.getElementById("bookingTicketType");
const bookingQuantity = document.getElementById("bookingQuantity");

const bookingConfirmation =
    document.getElementById("bookingConfirmation");

const confirmationMessage =
    document.getElementById("confirmationMessage");


if (
    bookingDialog &&
    bookingForm &&
    bookingButtons.length > 0
) {
    // Keep the modal ticket selection and calculator in sync.
    bookingButtons.forEach(function(button) {
        button.addEventListener("click", function() {
            bookingForm.reset();
            bookingConfirmation.hidden = true;
            bookingForm.hidden = false;
            clearErrors();
            const selectedTicket = button.dataset.ticket;

            if (ticketType) {
                ticketType.value = selectedTicket;
                calculatePrice();
            }

            bookingTicketType.value = selectedTicket;
            bookingQuantity.value = quantityInput ? quantityInput.value : 1;
            bookingDialog.showModal();
        });
    });

    closeBooking.addEventListener("click", function() {
        bookingDialog.close();
    });

    finishBooking.addEventListener("click", function() {
        bookingDialog.close();
    });

    bookingDialog.addEventListener("click", function(event) {
        // Close only when the backdrop itself is clicked.
        if (event.target === bookingDialog) {
            bookingDialog.close();
        }
    });

    function clearErrors() {
        document.querySelectorAll(".error-message").forEach(function(error) {
            error.textContent = "";
        });
        document.querySelectorAll(".form-field input").forEach(function(input) {
            input.classList.remove("input-error");
        });
    }

    function showError(inputId, errorId, message) {
        const input = document.getElementById(inputId);
        const error = document.getElementById(errorId);
        if (error) {
            error.textContent = message;
        }
        if (input) {
            input.classList.add("input-error");
        }
    }

    bookingForm.querySelectorAll("input, select").forEach(function(input) {
        // Clear a field's error as the user edits it.
        function clearFieldError() {
            input.classList.remove("input-error");
            const error = document.getElementById(
                input.id.replace("customer", "").toLowerCase() + "Error"
            );
            if (error) {
                error.textContent = "";
            }
        }

        const eventName = input.tagName === "SELECT" ? "change" : "input";
        input.addEventListener(eventName, clearFieldError);
    });

    const termsCheckbox = document.getElementById("termsAccepted");
    if (termsCheckbox) {
        termsCheckbox.addEventListener("change", function() {
            if (termsCheckbox.checked) {
                document.getElementById("termsError").textContent = "";
            }
        });
    }

    bookingForm.addEventListener("submit", function(event) {
        // Validate here to show inline errors without a page reload.
        event.preventDefault();
        clearErrors();
        let isValid = true;

        const name = document.getElementById("customerName").value.trim();
        const email = document.getElementById("customerEmail").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();
        const quantity = Number(bookingQuantity.value);
        const termsAccepted =
            document.getElementById("termsAccepted").checked;

        if (name === "") {
            showError(
                "customerName",
                "nameError",
                "Please enter your full name."
            );
            isValid = false;
        }

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email === "") {
            showError(
                "customerEmail",
                "emailError",
                "Please enter your email address."
            );
            isValid = false;
        } else if (!emailPattern.test(email)) {
            showError(
                "customerEmail",
                "emailError",
                "Please enter a valid email address."
            );
            isValid = false;
        }

        // Ignore common phone-number separators during validation.
        const cleanedPhone = phone.replace(/[\s\-()]/g, "");
        const phonePattern = /^\+?[0-9]{10,15}$/;
        if (phone === "") {
            showError(
                "customerPhone",
                "phoneError",
                "Please enter your phone number."
            );
            isValid = false;
        } else if (!phonePattern.test(cleanedPhone)) {
            showError(
                "customerPhone",
                "phoneError",
                "Please enter a valid phone number."
            );
            isValid = false;
        }

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 10
        ) {

            showError(
                "bookingQuantity",
                "quantityError",
                "Choose between 1 and 10 tickets."
            );
            isValid = false;
        }

        if (!termsAccepted) {
            document.getElementById("termsError").textContent =
                "You must accept the terms and conditions.";
            isValid = false;
        }

        if (!isValid) {
            return;
        }

        // Refresh the displayed total only after the form is valid.
        if (ticketType && quantityInput) {
            ticketType.value = bookingTicketType.value;
            quantityInput.value = quantity;
            calculatePrice();
        }

        const totalPrice = finalPrice ? finalPrice.textContent : "Price unavailable";
        const numberOfPeople =
            bookingTicketType.value === "group" ? quantity * 4 : quantity;
        const ticketName = bookingTicketType.options[
            bookingTicketType.selectedIndex
        ].text;

        confirmationMessage.textContent =
            `Thank you, ${name}! Your booking for ${quantity} ${ticketName} ticket(s) has been confirmed. ` +
            `This booking covers ${numberOfPeople} person/people. Your total is ${totalPrice}. ` +
            `A confirmation would be sent to ${email} if this was real, and there was a database.`;
        bookingForm.hidden = true;
        bookingConfirmation.hidden = false;
    });
}

// Schedule day filter

const dayButtons = document.querySelectorAll(".day-button");

const scheduleRows = document.querySelectorAll(
    ".schedule-table tbody tr"
);

const scheduleTitle = document.getElementById("schedule-title");
const scheduleTitles = {
    day1: "DAY 1 - SATURDAY",
    day2: "DAY 2 - SUNDAY"
};

if (dayButtons.length > 0 && scheduleRows.length > 0 && scheduleTitle) {
    // Show the selected day's performances and mark its filter button.
    function showSchedule(selectedDay) {
        scheduleRows.forEach(function(row) {
            row.style.display = row.dataset.day === selectedDay ? "" : "none";
        });

        dayButtons.forEach(function(button) {
            button.classList.toggle("active", button.dataset.day === selectedDay);
        });

        if (scheduleTitles[selectedDay]) {
            scheduleTitle.textContent = scheduleTitles[selectedDay];
        }
    }

    dayButtons.forEach(function(button) {
        button.addEventListener("click", function() {
            showSchedule(button.dataset.day);
        });
    });

    showSchedule("day1");
}
