// Rate used to estimate earnings (₹ per kg) - change as needed
const RATE_PER_KG = 10;

// Read and save lists in the browser's localStorage
function load(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}
function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Fill a table: keep the header row, replace the rest
function fillTable(table, rows, emptyText, columns) {
    while (table.rows.length > 1) table.deleteRow(1);
    if (rows.length === 0) {
        table.insertRow().innerHTML = `<td colspan="${columns}" class="empty">${emptyText}</td>`;
        return;
    }
    rows.forEach(html => table.insertRow().innerHTML = html);
}


/* ===== Manage Recycling Center ===== */

const centerInputs = document.querySelectorAll("#center input");
const centerButton = document.querySelector("#center .ft-btn");

function showCenter() {
    const saved = JSON.parse(localStorage.getItem("center"));
    if (!saved) return;
    centerInputs.forEach((input, i) => {
        if (input.type === "checkbox") input.checked = saved[i];
        else input.value = saved[i];
    });
}

centerButton.addEventListener("click", () => {
    const values = [...centerInputs].map(i => i.type === "checkbox" ? i.checked : i.value);
    localStorage.setItem("center", JSON.stringify(values));
    alert("Center details saved");
});


/* ===== Pickup Requests ===== */

const pickupTable = document.querySelector("#pickups table");

function showPickups() {
    const list = load("pickupRequests");
    const rows = list.map((p, i) => {
        let actions = "";
        if (p.status === "Pending") {
            actions = `<button class="ft-btn small" data-i="${i}" data-s="Accepted">Accept</button>
                       <button class="ft-btn small" data-i="${i}" data-s="Rejected">Reject</button>`;
        } else if (p.status === "Accepted") {
            actions = `<button class="ft-btn small" data-i="${i}" data-s="Completed">Complete</button>`;
        }
        return `<td>${p.user}</td><td>${p.address}</td><td>${p.waste}</td>
                <td>${p.status}</td><td>${actions}</td>`;
    });
    fillTable(pickupTable, rows, "No pickup requests yet.", 5);
    showStats();
}

pickupTable.addEventListener("click", e => {
    if (!e.target.dataset.s) return;
    const list = load("pickupRequests");
    list[e.target.dataset.i].status = e.target.dataset.s;
    save("pickupRequests", list);
    showPickups();
});


/* ===== Collection & Earnings ===== */

function showStats() {
    const done = load("pickupRequests").filter(p => p.status === "Completed");
    const kg = done.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
    const numbers = document.querySelectorAll("#earnings .ft-stat strong");
    numbers[0].textContent = done.length;
    numbers[1].textContent = kg + " kg";
    numbers[2].textContent = "₹" + kg * RATE_PER_KG;
}


/* ===== Community Events ===== */



// COMMUNITY EVENTS DATA

const EVENTS = [
    {
        id: 'e1',
        icon: '🌳',
        title: 'Park Clean-Up Drive',
        kind: 'Clean-up drive',
        days: 6,
        time: '8:00 AM',
        place: 'A local park, Phagwara',
        joined: 18
    },
    {
        id: 'e2',
        icon: '🔌',
        title: 'E-Waste Collection Day',
        kind: 'E-waste campaign',
        days: 12,
        time: '10:00 AM',
        place: 'Community hall, Phagwara',
        joined: 24
    },
    {
        id: 'e3',
        icon: '🎓',
        title: 'Inter-College Recycling Challenge',
        kind: 'College competition',
        days: 19,
        time: '11:00 AM',
        place: 'College campus, Phagwara',
        joined: 41
    },
    {
        id: 'e4',
        icon: '📣',
        title: 'Zero-Waste Awareness Walk',
        kind: 'Awareness event',
        days: 26,
        time: '9:00 AM',
        place: 'City centre, Phagwara',
        joined: 33
    }
];

// STORE JOINED EVENTS
let joined = {};

// HELPER FUNCTIONS
function $(id) {
    return document.getElementById(id);
}

function load(key) {
    return JSON.parse(localStorage.getItem(key));
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// GENERATE EVENT DATE
function eventDate(daysFromNow) {
    const d = new Date();

    d.setDate(d.getDate() + daysFromNow);

    return d.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// DISPLAY EVENTS
function showEvents() {

    const container = $('ft-events');

    if (!container) {
        console.error("ft-events container not found!");
        return;
    }

    container.innerHTML = EVENTS.map(e => `
        <div class="ft-event">

            <div>
                <span class="ft-pill">${e.kind}</span>
            </div>

            <h4>${e.icon} ${e.title}</h4>

            <div class="meta">
                📅 ${eventDate(e.days)}, ${e.time}
            </div>

            <div class="meta">
                📍 ${e.place}
            </div>

            <div class="btnrow">

                <span class="ft-muted">
                    ${e.joined + (joined[e.id] ? 1 : 0)} joined
                </span>

                <button
                    class="ft-btn small"
                    data-id="${e.id}"
                    type="button">

                    ${joined[e.id] ? 'Joined ✓' : 'Join Event'}

                </button>

            </div>

        </div>
    `).join('');
}

// SETUP EVENT FUNCTIONALITY
function setupEvents() {

    joined = load('ecoEvents') || {};

    const container = $('ft-events');

    if (!container) {
        console.error("Events section not found!");
        return;
    }

    // Handle Join Event button clicks
    container.addEventListener('click', function(e) {

        const button = e.target.closest('button[data-id]');

        if (!button) return;

        const id = button.dataset.id;

        joined[id] = !joined[id];

        save('ecoEvents', joined);

        showEvents();

    });

    showEvents();
}

// INITIALIZE
document.addEventListener('DOMContentLoaded', setupEvents);


/* ===== Waste Problem Reports ===== */

const reportTable = document.querySelector("#reports table");

function showReports() {
    const rows = load("reports").map((r, i) => `
        <td>${r.location}</td><td>${r.problem}</td><td>${r.status}</td>
        <td>
            <select data-i="${i}">
                <option ${r.status === "Pending" ? "selected" : ""}>Pending</option>
                <option ${r.status === "In Progress" ? "selected" : ""}>In Progress</option>
                <option ${r.status === "Resolved" ? "selected" : ""}>Resolved</option>
            </select>
        </td>`);
    fillTable(reportTable, rows, "No reports yet.", 4);
}

reportTable.addEventListener("change", e => {
    const list = load("reports");
    list[e.target.dataset.i].status = e.target.value;
    save("reports", list);
    showReports();
});


/* ===== Starting data (used only the first time the page opens) ===== */

if (localStorage.getItem("center") === null) {
    save("center", [
        "Plot 14, Industrial Area, Phase 2", "98765 43210", "09:00", "18:00",
        true, true, true, true, false, false
    ]);
}

if (localStorage.getItem("pickupRequests") === null) {
    save("pickupRequests", [
        { user: "Simran Kaur",   address: "House 221, Model Town",     waste: "Plastic",  quantity: 12, status: "Pending" },
        { user: "Rohit Sharma",  address: "Flat 4B, Green Avenue",     waste: "Paper",    quantity: 20, status: "Pending" },
        { user: "Anita Verma",   address: "St. 7, Sarabha Nagar",      waste: "Metal",    quantity: 35, status: "Accepted" },
        { user: "Gurpreet Singh", address: "Shop 9, Main Market",      waste: "Glass",    quantity: 18, status: "Completed" },
        { user: "Neha Gupta",    address: "House 58, Civil Lines",     waste: "E-waste",  quantity: 8,  status: "Completed" },
        { user: "Amit Joshi",    address: "Block C, Rishi Nagar",      waste: "Plastic",  quantity: 25, status: "Completed" },
        { user: "Pooja Mehta",   address: "House 12, Dugri Road",      waste: "Organic",  quantity: 15, status: "Rejected" }
    ]);
}

if (localStorage.getItem("events") === null) {
    save("events", [
        { name: "Community Park Clean-Up",   date: "15 Nov 2026", location: "City Park, Main Gate",      joined: false },
        { name: "Plastic-Free Market Drive", date: "22 Nov 2026", location: "Central Market",            joined: true },
        { name: "E-waste Collection Camp",   date: "29 Nov 2026", location: "Community Hall, Phase 1",   joined: false },
        { name: "Canal Side Clean-Up",       date: "06 Dec 2026", location: "Canal Road Bridge",         joined: false }
    ]);
}

if (localStorage.getItem("reports") === null) {
    save("reports", [
        { location: "Near Bus Stand",        problem: "Overflowing public bin",        status: "Pending" },
        { location: "Sector 3 Park",         problem: "Plastic dumped near the gate",  status: "In Progress" },
        { location: "Canal Road",            problem: "Burning of waste",              status: "Pending" },
        { location: "Main Market Lane",      problem: "Garbage not collected for days", status: "Resolved" }
    ]);
}

/*==== Game ====*/
/* WASTE ITEMS AND RECYCLING GUIDANCE */

const wasteItems = [

    {
        name: "Newspaper",
        emoji: "📰",
        type: "paper",
        hint: "Newspapers are made from paper fibres.",
        guide: "Put clean, dry newspapers in the paper recycling bin."
    },

    {
        name: "Cardboard Box",
        emoji: "📦",
        type: "paper",
        hint: "Cardboard is a paper-based material.",
        guide: "Flatten clean cardboard boxes before recycling."
    },

    {
        name: "Office Paper",
        emoji: "📃",
        type: "paper",
        hint: "Clean writing and printing paper can be recycled.",
        guide: "Keep paper dry and free from food contamination."
    },

    {
        name: "Plastic Bottle",
        emoji: "🧴",
        type: "plastic",
        hint: "This bottle is made from plastic.",
        guide: "Empty and rinse the bottle. Follow local rules for caps and labels."
    },

    {
        name: "Plastic Container",
        emoji: "🥡",
        type: "plastic",
        hint: "This food container is made of plastic.",
        guide: "Empty and clean recyclable plastic containers before sorting."
    },

    {
        name: "Plastic Cup",
        emoji: "🥤",
        type: "plastic",
        hint: "This disposable cup is a plastic item.",
        guide: "Check local recycling rules because not every plastic cup is accepted."
    },

    {
        name: "Glass Bottle",
        emoji: "🍾",
        type: "glass",
        hint: "Glass bottles belong in glass recycling where accepted.",
        guide: "Empty the bottle and place it in the glass recycling stream."
    },

    {
        name: "Glass Jar",
        emoji: "🫙",
        type: "glass",
        hint: "Glass jars can often be recycled.",
        guide: "Empty and rinse the jar. Check local rules for lids."
    },

    {
        name: "Glass Container",
        emoji: "🥛",
        type: "glass",
        hint: "This container is made of glass.",
        guide: "Use the glass recycling stream if your local facility accepts it."
    },

    {
        name: "Aluminium Can",
        emoji: "🥫",
        type: "metal",
        hint: "Aluminium is a recyclable metal.",
        guide: "Empty and rinse the can before recycling."
    },

    {
        name: "Metal Tin",
        emoji: "🛢️",
        type: "metal",
        hint: "Metal tins can be recycled.",
        guide: "Remove leftover food and follow local metal recycling rules."
    },

    {
        name: "Steel Can",
        emoji: "🥫",
        type: "metal",
        hint: "Steel is a type of metal.",
        guide: "Empty and rinse the can before placing it in metal recycling."
    },

    {
        name: "Banana Peel",
        emoji: "🍌",
        type: "organic",
        hint: "Fruit peels are biodegradable organic waste.",
        guide: "Place fruit peels in an approved compost or wet-waste bin."
    },

    {
        name: "Vegetable Scraps",
        emoji: "🥕",
        type: "organic",
        hint: "Vegetable leftovers can decompose naturally.",
        guide: "Collect vegetable scraps for composting or approved organic-waste collection."
    },

    {
        name: "Dry Leaves",
        emoji: "🍂",
        type: "organic",
        hint: "Leaves are natural biodegradable material.",
        guide: "Use dry leaves for composting or garden-waste collection."
    }

];

/* GAME VARIABLES */

let items = [];
let currentIndex = 0;
let score = 0;
let mistakes = 0;
let mistakeList = [];

const wasteItem = document.getElementById("wasteItem");

const bins = document.querySelectorAll(".bin");

/* SHUFFLE ITEMS */

function shuffle(array) {

    return [...array].sort(() => Math.random() - 0.5);

}

/* START GAME */

function startGame() {

    items = shuffle(wasteItems);

    currentIndex = 0;
    score = 0;
    mistakes = 0;
    mistakeList = [];

    document.getElementById("result").style.display = "none";

    wasteItem.style.display = "block";

    updateScore();

    showItem();

}

/* SHOW CURRENT ITEM */

function showItem() {

    if (currentIndex >= items.length) {

        endGame();

        return;

    }

    const item = items[currentIndex];

    document.getElementById("itemName").textContent = item.name;

    document.getElementById("itemEmoji").textContent = item.emoji;

    document.getElementById("remaining").textContent =
        items.length - currentIndex;

    document.getElementById("feedback").innerHTML =
        "👆 Drag <strong>" + item.name +
        "</strong> into the correct bin.";

    document.getElementById("progress").style.width =
        (currentIndex / items.length * 100) + "%";

}

/* UPDATE SCORE */

function updateScore() {

    document.getElementById("score").textContent = score;

    document.getElementById("mistakes").textContent = mistakes;

}

/* SHOW HINT */

function showHint() {

    if (currentIndex >= items.length) return;

    const item = items[currentIndex];

    document.getElementById("feedback").innerHTML =
        "💡 <strong>Hint:</strong> " + item.hint;

}

/* CHECK ANSWER */

function checkAnswer(category) {

    if (currentIndex >= items.length) return;

    const item = items[currentIndex];

    if (category === item.type) {

        score += 10;

        document.getElementById("feedback").innerHTML =
            '<span class="correct">✅ Correct! +10 points</span><br>' +
            item.guide;

    } else {

        mistakes++;

        mistakeList.push({
            name: item.name,
            selected: category,
            correct: item.type,
            guide: item.guide
        });

        document.getElementById("feedback").innerHTML =
            '<span class="wrong">❌ Incorrect placement!</span><br>' +
            "Correct bin: <strong>" + item.type.toUpperCase() +
            "</strong><br>" + item.guide;

    }

    updateScore();

    currentIndex++;

    document.getElementById("remaining").textContent =
        items.length - currentIndex;

    document.getElementById("progress").style.width =
        (currentIndex / items.length * 100) + "%";

    wasteItem.style.opacity = "0";

    setTimeout(() => {

        wasteItem.style.opacity = "1";

        showItem();

    }, 1300);

}

/* DESKTOP DRAG AND DROP */

wasteItem.addEventListener("dragstart", function(event) {

    event.dataTransfer.setData("text/plain", "waste");

});

bins.forEach(bin => {

    bin.addEventListener("dragover", function(event) {

        event.preventDefault();

        bin.classList.add("drag-over");

    });

    bin.addEventListener("dragleave", function() {

        bin.classList.remove("drag-over");

    });

    bin.addEventListener("drop", function(event) {

        event.preventDefault();

        bin.classList.remove("drag-over");

        checkAnswer(bin.dataset.type);

    });

    /* MOBILE CLICK SUPPORT */

    bin.addEventListener("click", function() {

        checkAnswer(bin.dataset.type);

    });

});

/* TOUCH AND MOUSE POINTER DRAG */

let dragging = false;
let pointerStartX = 0;
let pointerStartY = 0;

wasteItem.addEventListener("pointerdown", function(event) {

    if (event.pointerType === "mouse") return;

    dragging = true;

    pointerStartX = event.clientX;
    pointerStartY = event.clientY;

    wasteItem.setPointerCapture(event.pointerId);

});

wasteItem.addEventListener("pointerup", function(event) {

    if (!dragging) return;

    dragging = false;

    const target = document.elementFromPoint(
        event.clientX,
        event.clientY
    );

    const bin = target ? target.closest(".bin") : null;

    if (bin) {

        checkAnswer(bin.dataset.type);

    } else {

        document.getElementById("feedback").innerHTML =
            "👇 Drop the item inside one of the recycling bins.";

    }

});

/* END GAME */

function endGame() {

    wasteItem.style.display = "none";

    document.getElementById("progress").style.width = "100%";

    document.getElementById("remaining").textContent = "0";

    document.getElementById("result").style.display = "block";

    document.getElementById("finalScore").textContent =
        score + " / " + (items.length * 10);

    let percentage = (score / (items.length * 10)) * 100;

    let message = "";

    if (percentage === 100) {

        message = "🏆 Perfect! You are a Recycling Champion!";

    } else if (percentage >= 70) {

        message = "🌟 Excellent work! You understand recycling well.";

    } else if (percentage >= 40) {

        message = "👍 Good effort! Keep learning and improving.";

    } else {

        message = "🌱 Keep practising! Every small step helps the planet.";

    }

    document.getElementById("resultMessage").textContent = message;

    let details = document.getElementById("mistakeDetails");

    if (mistakeList.length === 0) {

        details.innerHTML =
            "<p>🎉 No mistakes! You sorted every item correctly.</p>";

    } else {

        details.innerHTML = mistakeList.map((mistake, index) => {

            return `
                <p>
                <strong>${index + 1}. ${mistake.name}</strong><br>
                Your answer: ${mistake.selected.toUpperCase()}<br>
                Correct answer: ${mistake.correct.toUpperCase()}<br>
                💡 ${mistake.guide}
                </p><br>
            `;

        }).join("");

    }

}

/* RESTART */

function restartGame() {

    startGame();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

/* INITIALIZE */

startGame();



/* ===== Start ===== */

showCenter();
showPickups();
showEvents();
showReports();
