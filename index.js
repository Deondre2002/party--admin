// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = 2506;
const API =
  "https://fsa-crud-2aa9294fe819.herokuapp.com/api/2506-ftb-et-web-ft";

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

// === API Functions ===

/** Updates state with all parties from the API */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with a single party from the API */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all RSVPs from the API */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all guests from the API */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Create a new party */
async function createParty(party) {
  try {
    const response = await fetch(API + "/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(party),
    });
    if (!response.ok) throw new Error("Failed to create party");
    await getParties();
  } catch (e) {
    console.error(e);
  }
}

/** Delete a party */
async function deleteParty(id) {
  try {
    const response = await fetch(API + "/events/" + id, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete party");
    selectedParty = null;
    await getParties();
  } catch (e) {
    console.error(e);
  }
}

// === Components ===

/** Party name that shows more details about the party when clicked */
function PartyListItem(party) {
  const $li = document.createElement("li");

  if (party.id === selectedParty?.id) {
    $li.classList.add("selected");
  }

  $li.innerHTML = `
    <a href="#selected">${party.name}</a>
  `;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <guest-list></guest-list>
  `;

  $party.querySelector("guest-list").replaceWith(GuestList());

  // delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete Party";
  deleteBtn.addEventListener("click", () => deleteParty(selectedParty.id));
  $party.appendChild(deleteBtn);

  return $party;
}

/** List of guests attending the selected party */
function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty?.id
    )
  );

  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });
  $ul.replaceChildren(...$guests);

  return $ul;
}

/** Form to create a new party */
function PartyForm() {
  const $form = document.createElement("form");

  $form.innerHTML = `
    <input name="name" placeholder="party name" required /> 
    <input name="date" type="date" required />
    <input name="location" placeholder="party location" required />
    <textarea name="description" placeholder="party description" required></textarea>
    <button type="submit">Create Party</button>
  `;

  $form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formdata = new FormData($form);
    const newParty = Object.fromEntries(formdata.entries());
    createParty(newParty);
    $form.reset();
  });

  return $form;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <party-list></party-list>
        <h2>Create a Party</h2>
        <party-form></party-form>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <selected-party></selected-party>
      </section>
    </main>
  `;

  $app.querySelector("party-list").replaceWith(PartyList());
  $app.querySelector("selected-party").replaceWith(SelectedParty());
  $app.querySelector("party-form").replaceWith(PartyForm());
}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();

render();
