
// PLAN A TRIP AND SAVE IT
async function planTrip() {

    let destination = document.getElementById("destination").value.trim();
    let travelDate = document.getElementById("travelDate").value;
    let travellers = Number(document.getElementById("travellers").value);
    let budget = Number(document.getElementById("budget").value);

    if (
        destination === "" ||
        travelDate === "" ||
        !Number.isInteger(travellers) ||
        travellers < 1 ||
        !Number.isFinite(budget) ||
        budget <= 0
    ) {
        alert("Please enter all valid travel details!");
        return;
    }

    try {

        const response = await fetch("/save-plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                destination: destination,
                travelDate: travelDate,
                travellers: travellers,
                budget: budget
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to save travel plan.");
            return;
        }

        document.getElementById("result").textContent =
            "Travel plan saved successfully! Destination: " +
            destination + ". Happy Journey!";

    } catch (error) {
        alert("Unable to connect to the server.");
        console.error(error);
    }
}


// SELECT POPULAR DESTINATION
function selectDestination(place, amount) {

    document.getElementById("destination").value = place;
    document.getElementById("budget").value = amount;

    alert(place + " selected successfully!");
}


// GENERATE ITINERARY
function generateItinerary() {

    let destination = document.getElementById("destination").value.trim();
    let days = Number(document.getElementById("days").value);

    if (destination === "") {
        alert("Please select a destination first!");
        return;
    }

    if (!Number.isInteger(days) || days < 1 || days > 7) {
        alert("Please enter between 1 and 7 days!");
        return;
    }

    let result = document.getElementById("itineraryResult");
    result.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Your Travel Plan for " + destination;
    result.appendChild(heading);

    for (let i = 1; i <= days; i++) {

        const dayHeading = document.createElement("h4");
        dayHeading.textContent = "Day " + i;
        result.appendChild(dayHeading);

        const paragraph = document.createElement("p");

        if (destination.toLowerCase() === "mysore") {
            paragraph.textContent =
                "Visit Mysore Palace and Brindavan Gardens.";
        }
        else if (destination.toLowerCase() === "goa") {
            paragraph.textContent =
                "Explore beautiful beaches and local markets.";
        }
        else if (destination.toLowerCase() === "ooty") {
            paragraph.textContent =
                "Visit Ooty Lake and Botanical Gardens.";
        }
        else {
            paragraph.textContent =
                "Explore popular attractions in " + destination + ".";
        }

        result.appendChild(paragraph);
    }
}


// CALCULATE BUDGET
function calculateBudget() {

    let budget = Number(document.getElementById("budget").value);
    let travellers = Number(document.getElementById("travellers").value);

    if (
        !Number.isFinite(budget) ||
        !Number.isInteger(travellers) ||
        budget <= 0 ||
        travellers < 1
    ) {
        alert("Please enter a valid budget and number of travellers!");
        return;
    }

    let accommodation = budget * 0.40;
    let food = budget * 0.25;
    let transport = budget * 0.20;
    let activities = budget * 0.15;

    let perPerson = budget / travellers;

    document.getElementById("budgetResult").innerHTML =

        "<h3>Estimated Budget Details</h3>" +
        "<p>Total Budget: ₹" + budget.toFixed(2) + "</p>" +
        "<p>Budget Per Person: ₹" + perPerson.toFixed(2) + "</p>" +
        "<p>Accommodation: ₹" + accommodation.toFixed(2) + "</p>" +
        "<p>Food: ₹" + food.toFixed(2) + "</p>" +
        "<p>Transport: ₹" + transport.toFixed(2) + "</p>" +
        "<p>Activities: ₹" + activities.toFixed(2) + "</p>";
}


// VIEW SAVED TRAVEL PLANS
async function viewSavedPlans() {

    const result = document.getElementById("savedPlansResult");

    result.textContent = "Loading your saved trips...";

    try {

        const response = await fetch("/view-plans");
        const plans = await response.json();

        if (!response.ok) {
            throw new Error(plans.message || "Unable to load trips.");
        }

        if (plans.length === 0) {
            result.textContent = "No saved travel plans found.";
            return;
        }

        result.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = "Your Saved Trips";
        result.appendChild(heading);

        plans.forEach(plan => {

            const card = document.createElement("div");

            const details = [
                "Destination: " + plan.destination,
                "Travel Date: " + plan.travel_date,
                "Travellers: " + plan.travellers,
                "Budget: ₹" + plan.budget
            ];

            details.forEach(detail => {
                const paragraph = document.createElement("p");
                paragraph.textContent = detail;
                card.appendChild(paragraph);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Trip";
            deleteButton.onclick = () => deleteTravelPlan(plan.id);

            card.appendChild(deleteButton);
            result.appendChild(card);
        });

    } catch (error) {
        result.textContent = "Error: " + error.message;
    }
}


// DELETE TRAVEL PLAN
async function deleteTravelPlan(id) {

    if (!confirm("Are you sure you want to delete this trip?")) {
        return;
    }

    try {

        const response = await fetch(`/delete-plan/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to delete trip.");
            return;
        }

        alert(data.message);
        viewSavedPlans();

    } catch (error) {
        alert("Unable to delete travel plan.");
    }
}
