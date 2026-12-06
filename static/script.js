
async function loadTeam() {
    const response = await fetch("/api/team");
    const members = await response.json();

    const teamList = document.getElementById("team-list");

    teamList.innerHTML = "";

    let availableCount = 0;

    members.forEach(member => {
        const isAvailable = Boolean(member.available);

        if (isAvailable) availableCount++;

        const div = document.createElement("div");
        div.className = "member";

        
div.innerHTML = `
    <div>
        <h3>${member.name}</h3>
        <p>${member.role}</p>
        <div class="status ${isAvailable ? 'on' : 'off'}">
            ${isAvailable ? '● Available' : '● Unavailable'}
        </div>
    </div>

    <div class="member-actions">
        <label class="switch">
            <input type="checkbox"
                ${isAvailable ? "checked" : ""}
                onchange="updateAvailability(${member.id}, this)">
            <span class="slider"></span>
        </label>

        <button class="delete-btn"
            onclick="deleteMember(${member.id})">
            Delete
        </button>
    </div>
;


            <label class="switch">
                <input type="checkbox"
                    ${isAvailable ? "checked" : ""}
                    onchange="updateAvailability(${member.id}, this)">
                <span class="slider"></span>
            </label>
        `;

        teamList.appendChild(div);
    });

    document.getElementById("total").textContent = members.length;
    document.getElementById("available").textContent = availableCount;
    document.getElementById("unavailable").textContent =
        members.length - availableCount;
}

async function updateAvailability(id, toggle) {
    toggle.disabled = true;

    const newStatus = toggle.checked;

    try {
        const response = await fetch(`/api/team/${id}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                available: newStatus
            })
        });

        if (!response.ok) {
            throw new Error("Update failed");
        }

        await loadTeam();

    } catch (error) {
        toggle.checked = !newStatus;
        alert("Unable to update availability!");

    } finally {
        toggle.disabled = false;
    }
}

loadTeam();

function filterTeam() {
    const search = document.getElementById("search")
        .value.toLowerCase();

    const filter = document.getElementById("filter").value;

    const members = document.querySelectorAll(".member");

    members.forEach(member => {
        const name = member.querySelector("h3")
            .textContent.toLowerCase();

        const status = member.querySelector(".status")
            .classList.contains("on")
            ? "available"
            : "unavailable";

        const matchesSearch = name.includes(search);

        const matchesFilter =
            filter === "all" || filter === status;

        member.style.display =
            matchesSearch && matchesFilter ? "flex" : "none";
    });
}
filterTeam();

async function addMember() {
    const name = prompt("Enter team member name:");
    if (!name || !name.trim()) return;

    const role = prompt("Enter team member role:");
    if (!role || !role.trim()) return;

    try {
        const response = await fetch("/api/team", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name.trim(),
                role: role.trim()
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to add member");
        }

        await loadTeam();
        alert("Team member added successfully!");

    } catch (error) {
        alert(error.message);
    }
}

async function deleteMember(id) {
    if (!confirm("Are you sure you want to delete this member?")) {
        return;
    }

    try {
        const response = await fetch(`/api/team/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        await loadTeam();

    } catch (error) {
        alert(error.message);
    }
}
