
// 
// MOBILE NAVIGATION
// 

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");

if (menuButton && navigation) {

    // Open and close the navigation menu
    menuButton.addEventListener("click", function() {

        const isOpen = navigation.classList.toggle("open");

        menuButton.setAttribute("aria-expanded", String(isOpen));

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );

    });

    // Close the menu after selecting a link
    navigation.querySelectorAll("a").forEach(function(link) {

        link.addEventListener("click", function() {

            navigation.classList.remove("open");

            menuButton.setAttribute("aria-expanded", "false");

            menuButton.setAttribute("aria-label", "Open navigation");

        });

    });

}



// 
// DYNAMIC TICKET PRICING
// 

// Ticket prices
const ticketPrices = {
    standard: 50,
    vip: 75,
    group: 175
};

// Festival date
// Change this if your actual festival date is different
const festivalDate = new Date("2027-08-15T23:59:59");

// Get HTML elements
const ticketType = document.getElementById("ticketType");
const locationSelect = document.getElementById("customerLocation");
const quantityInput = document.getElementById("ticketQuantity");

const decreaseButton = document.getElementById("decreaseQuantity");
const increaseButton = document.getElementById("increaseQuantity");

const finalPrice = document.getElementById("finalPrice");
const priceBreakdown = document.getElementById("priceBreakdown");


// Only run the calculator if its HTML elements exist
if (
    ticketType &&
    locationSelect &&
    quantityInput &&
    decreaseButton &&
    increaseButton &&
    finalPrice &&
    priceBreakdown
) {

    // Calculate ticket price
    function calculatePrice() {

        // Get the selected ticket price
        let price = ticketPrices[ticketType.value];

        // Stop if an invalid ticket type is selected
        if (price === undefined) {
            return;
        }

        let explanation = "Base ticket price: £" + price.toFixed(2);


        // LOCATION PRICING

        if (locationSelect.value === "international") {

            price += 10;

            explanation += "<br>International surcharge: +£10.00";

        }


        // TIME OF DAY PRICING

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


        // TIME OF YEAR PRICING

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


        // TICKET QUANTITY

        const quantity = Number(quantityInput.value);

        // Work out the total price
        const total = price * quantity;

        // Work out the number of people
        let people = quantity;

        if (ticketType.value === "group") {
            people = quantity * 4;
        }


        // DISPLAY PRICE BREAKDOWN

        explanation += "<br>Price per ticket: £" + price.toFixed(2);

        explanation += "<br>Number of tickets: " + quantity;

        if (ticketType.value === "group") {

            explanation += "<br>Number of people: " + people;

        }

        priceBreakdown.innerHTML = explanation;

        finalPrice.textContent = "£" + total.toFixed(2);

    }

    // DECREASE QUANTIT

    decreaseButton.addEventListener("click", function() {

        let quantity = Number(quantityInput.value);

        if (quantity > 1) {

            quantity--;

            quantityInput.value = quantity;

            calculatePrice();

        }

    });

    // INCREASE QUANTIT

    increaseButton.addEventListener("click", function() {

        let quantity = Number(quantityInput.value);

        if (quantity < 10) {

            quantity++;

            quantityInput.value = quantity;

            calculatePrice();

        }

    });

    // UPDATE WHEN OPTIONS CHANGE

    ticketType.addEventListener("change", calculatePrice);

    locationSelect.addEventListener("change", calculatePrice);


    // Calculate the initial price
    calculatePrice();

}



// 
// SCHEDULE DAY FILTER
// 

const dayButtons = document.querySelectorAll(".day-button");

const scheduleRows = document.querySelectorAll(
    ".schedule-table tbody tr"
);

const scheduleTitle = document.getElementById("schedule-title");


// Only run the filter if the schedule exists
if (dayButtons.length > 0 && scheduleRows.length > 0 && scheduleTitle) {

    // Function to display the selected day
    function showSchedule(selectedDay) {

        // Show the matching rows and hide the others
        scheduleRows.forEach(function(row) {

            if (row.dataset.day === selectedDay) {

                row.style.display = "";

            } else {

                row.style.display = "none";

            }

        });


        // Update the active button
        dayButtons.forEach(function(button) {

            if (button.dataset.day === selectedDay) {

                button.classList.add("active");

            } else {

                button.classList.remove("active");

            }

        });


        // Update the schedule heading
        if (selectedDay === "day1") {

            scheduleTitle.textContent = "DAY 1 - SATURDAY";

        } else if (selectedDay === "day2") {

            scheduleTitle.textContent = "DAY 2 - SUNDAY";

        }

    }


    // Add a click event to each filter button
    dayButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            showSchedule(button.dataset.day);

        });

    });


    // Display Day 1 when the page first loads
    showSchedule("day1");

}
