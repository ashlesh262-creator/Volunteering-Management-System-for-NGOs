"use strict";

const modal = document.getElementById("registrationModal");
const form = document.getElementById("registrationForm");
const nameInput = document.getElementById("volunteerName");
const eventInput = document.getElementById("selectedEvent");
const searchInput = document.getElementById("volunteerSearch");
const volunteerTable = document.getElementById("volunteerTable");
const emptySearch = document.getElementById("emptySearch");
const showingCount = document.getElementById("showingCount");
const volunteerCount = document.getElementById("volunteerCount");
const volunteerTotal = document.getElementById("volunteerTotal");
const toast = document.getElementById("toast");
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
let lastFocusedElement = null;
let toastTimeout;

function openRegistration(eventName) {
    lastFocusedElement = document.activeElement;
    eventInput.value = eventName || "";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    nameInput.focus();
}

function closeRegistration() {
    modal.hidden = true;
    document.body.style.overflow = "";
    form.reset();
    eventInput.value = "";
    if (lastFocusedElement instanceof HTMLElement) {
        lastFocusedElement.focus();
    }
}

function showToast(message, isError) {
    window.clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.classList.toggle("is-error", Boolean(isError));
    toast.classList.add("is-visible");
    toastTimeout = window.setTimeout(function () {
        toast.classList.remove("is-visible");
    }, 3500);
}

function initialsFor(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(function (part) {
        return part.charAt(0).toUpperCase();
    }).join("");
}

function addVolunteer(name, email, interest) {
    const row = document.createElement("tr");
    const personCell = document.createElement("td");
    const person = document.createElement("div");
    const avatar = document.createElement("span");
    const details = document.createElement("span");
    const fullName = document.createElement("strong");
    const emailAddress = document.createElement("small");
    const interestCell = document.createElement("td");
    const interestTag = document.createElement("span");
    const hoursCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    const statusDot = document.createElement("span");
    const actionCell = document.createElement("td");
    const action = document.createElement("button");
    const colors = ["avatar-green", "avatar-peach", "avatar-blue", "avatar-yellow"];
    const volunteerIndex = volunteerTable.rows.length;

    person.className = "person-cell";
    avatar.className = "avatar " + colors[volunteerIndex % colors.length];
    avatar.textContent = initialsFor(name);
    details.append(fullName, emailAddress);
    fullName.textContent = name;
    emailAddress.textContent = email;
    person.append(avatar, details);
    personCell.append(person);

    interestTag.className = "interest-tag";
    interestTag.textContent = interest;
    interestCell.append(interestTag);
    hoursCell.textContent = "0 hrs";

    status.className = "status-pill status-pending";
    status.textContent = "Onboarding";
    statusDot.setAttribute("aria-hidden", "true");
    status.prepend(statusDot);
    statusCell.append(status);

    action.className = "row-more";
    action.type = "button";
    action.setAttribute("aria-label", "More options for " + name);
    action.textContent = "···";
    actionCell.append(action);
    row.append(personCell, interestCell, hoursCell, statusCell, actionCell);
    volunteerTable.prepend(row);
    updateVolunteerCounts();
    filterVolunteers();
}

function updateVolunteerCounts() {
    const addedVolunteers = volunteerTable.rows.length - 3;
    const total = 248 + addedVolunteers;
    volunteerCount.textContent = String(total);
    volunteerTotal.textContent = String(total);
}

function filterVolunteers() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visibleRows = 0;
    Array.from(volunteerTable.rows).forEach(function (row) {
        const matches = row.textContent.toLocaleLowerCase().includes(query);
        row.hidden = !matches;
        if (matches) {
            visibleRows += 1;
        }
    });
    emptySearch.hidden = visibleRows !== 0;
    showingCount.textContent = String(visibleRows);
}

document.querySelectorAll("[data-open-registration]").forEach(function (button) {
    button.addEventListener("click", function () {
        openRegistration("");
    });
});

document.querySelectorAll("[data-event]").forEach(function (button) {
    button.addEventListener("click", function () {
        openRegistration(button.dataset.event);
    });
});

document.querySelectorAll("[data-close-registration]").forEach(function (button) {
    button.addEventListener("click", closeRegistration);
});

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeRegistration();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) {
        closeRegistration();
    }
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) {
        return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const interest = form.elements.interest.value;
    const selectedEvent = eventInput.value;
    if (!name || !email || !interest) {
        showToast("Please complete all volunteer details.", true);
        return;
    }

    addVolunteer(name, email, interest);
    closeRegistration();
    showToast(selectedEvent ? name + " was added. Follow up about " + selectedEvent + "." : name + " was added to your volunteer list.");
});

searchInput.addEventListener("input", filterVolunteers);

menuToggle.addEventListener("click", function () {
    const isOpen = sidebar.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

sidebar.querySelectorAll(".nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
        sidebar.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        sidebar.querySelectorAll(".nav-link").forEach(function (navLink) {
            navLink.classList.toggle("is-active", navLink === link);
        });
    });
});
