// ===== HELPERS =====

// Makes the HTML for one button
function btn(text, style = "") {
    return `<button class="btn ${style}">${text}</button>`;
}

// Changes the status (3rd column) and the action buttons (4th column) of a row
function updateRow(row, status, actions) {
    row.cells[2].textContent = status;
    row.cells[3].innerHTML = actions;
}

// Buttons that each table shows after an action
const recyclerButtons = {
    Approved: btn("Block", "danger"),
    Blocked: btn("Approve", "approve")
};

const centerButtons = {
    Approved: btn("Edit") + " " + btn("Remove", "danger"),
    Rejected: btn("Approve", "approve")
};

// ===== MAIN CLICK HANDLER =====

document.addEventListener("click", function (e) {
    const button = e.target.closest(".btn");
    if (!button) return;

    const card = button.closest(".card");
    const row = button.closest("tr");
    const type = card.dataset.type;
    const action = button.textContent.trim();

    // Delete / Remove (works in every table)
    if (action === "Delete" || action === "Remove") {
        if (confirm("Are you sure you want to delete this?")) row.remove();
        return;
    }

    // Edit (centers and events)
    if (action === "Edit") {
        const newName = prompt("Enter the new name:", row.cells[0].textContent);
        if (newName) row.cells[0].textContent = newName;
        return;
    }

    // Add a new event
    if (action === "+ Add New Event") {
        const name = prompt("Event name:");
        const date = name && prompt("Event date (e.g. 20 Nov 2026):");
        if (!name || !date) return;

        card.querySelector("tbody").insertAdjacentHTML("beforeend",
            `<tr>
                <td>${name}</td><td>${date}</td><td>0</td>
                <td>${btn("Edit")} ${btn("Delete", "danger")}</td>
            </tr>`);
        return;
    }

    // Users and recyclers: approve or block
    if (type === "users") {
        const status = action === "Approve" ? "Approved" : "Blocked";
        updateRow(row, status, recyclerButtons[status]);
    }

    // Pickups: assign a recycler
    if (type === "pickups" && action === "Assign") {
        const recycler = row.querySelector("select").value;
        if (recycler === "Select recycler") {
            alert("Please select a recycler first.");
            return;
        }
        row.cells[2].textContent = "Assigned";
        row.cells[3].textContent = recycler;
    }

    // Recycling centers: approve or reject
    if (type === "centers") {
        const status = action === "Approve" ? "Approved" : "Rejected";
        updateRow(row, status, centerButtons[status]);
    }

    // Complaints: pending or resolved
    if (type === "complaints") {
        if (action === "Mark Resolved") {
            updateRow(row, "Resolved", btn("Mark Pending") + " " + btn("Delete", "danger"));
        } else {
            updateRow(row, "Pending", btn("Mark Resolved", "approve") + " " + btn("Delete", "danger"));
        }
    }
});

// ===== ECO-POINTS AND STATISTICS =====

// Starting numbers (change these to your real data)
const stats = {
    users: 120,
    recyclers: 15,
    pickups: 340,
    waste: 2500,      // in kg
    points: 18000
};

// Every completed pickup adds this much waste and these eco-points
const WASTE_PER_PICKUP = 5;
const POINTS_PER_PICKUP = 50;

// The five numbers on the page, in the same order as your HTML
const statBoxes = document.querySelectorAll("#eco-points .stat span");

// Shows the numbers from the stats object on the page
function showStats() {
    statBoxes[0].textContent = stats.users.toLocaleString();
    statBoxes[1].textContent = stats.recyclers.toLocaleString();
    statBoxes[2].textContent = stats.pickups.toLocaleString();
    statBoxes[3].textContent = stats.waste.toLocaleString() + " kg";
    statBoxes[4].textContent = stats.points.toLocaleString();
}

// Call this when a pickup is completed
function completePickup() {
    stats.pickups++;
    stats.waste += WASTE_PER_PICKUP;
    stats.points += POINTS_PER_PICKUP;
    showStats();
}

// Call this when a recycler is approved (+1) or blocked (-1)
function changeRecyclers(change) {
    stats.recyclers += change;
    showStats();
}

// Show the numbers when the page loads
showStats();