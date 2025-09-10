// Import the functions we need from the Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, doc, updateDoc, serverTimestamp, addDoc } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

// === CRITICAL FIX: Wait for the HTML to be fully loaded before running the script ===
document.addEventListener('DOMContentLoaded', () => {

    // === STEP 1: FIREBASE CONFIG & INITIALIZATION ===
    const firebaseConfig = {
        apiKey: "AIzaSyAoLWS7FPfhU2t8F7VP6zDOiSdbXe2Cdok",
        authDomain: "udupi-food-signal.firebaseapp.com",
        projectId: "udupi-food-signal",
        storageBucket: "udupi-food-signal.firebasestorage.app",
        messagingSenderId: "1064468987920",
        appId: "1:1064468987920:web:dc9c26e3bfa42e45ab0a95",
        measurementId: "G-8GVLDRG5FS"
    };

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    // === STEP 2: GET HTML ELEMENTS ===
    // Page containers
    const customerPage = document.getElementById('customer-page');
    const adminPanel = document.getElementById('admin-panel');

    // Navigation links
    const gotoAdminLink = document.getElementById('goto-admin-link');
    const gotoCustomerLink = document.getElementById('goto-customer-link');

    // Customer Page elements
    const customerLoader = document.getElementById('customer-loader');
    const customerEateryList = document.getElementById('customer-eatery-list');
    const customerSearchBar = document.getElementById('customer-search-bar');

    // Admin Panel elements
    const adminLoader = document.getElementById('admin-loader');
    const adminEateryList = document.getElementById('admin-eatery-list');
    const addEateryForm = document.getElementById('add-eatery-form');
    const adminSearchBar = document.getElementById('admin-search-bar');


    // === STEP 3: RENDER FUNCTION ===
    function renderEateryList(listElement, docs, isAdminView) {
        listElement.innerHTML = '';
        
        // --- NEW SORTING LOGIC ---
        // This sorts the list to show open eateries first.
        const sortedDocs = docs.sort((a, b) => {
            const eateryA = a.data();
            const eateryB = b.data();
            // If status is different, sort by status (open ones first, so return -1 for A)
            if (eateryA.isOpen !== eateryB.isOpen) {
                return eateryA.isOpen ? -1 : 1;
            }
            // If status is the same, sort by name alphabetically
            return eateryA.name.localeCompare(eateryB.name);
        });

        sortedDocs.forEach(document => {
            const eatery = document.data();
            const id = document.id;
            const adminButtons = `<div class="card-actions"><button class="open-btn">Mark as Open</button><button class="closed-btn">Mark as Closed</button></div>`;
            const card = `
                <div class="eatery-card" data-id="${id}">
                    <div class="card-header">
                        <h2>${eatery.name}</h2>
                        <div class="status-indicator ${eatery.isOpen ? 'open' : 'closed'}"></div>
                    </div>
                    <div class="card-body">
                        <p>Last updated: ${eatery.lastUpdated ? eatery.lastUpdated.toDate().toLocaleTimeString() : 'Not available'}</p>
                    </div>
                    ${isAdminView ? adminButtons : ''}
                </div>`;
            listElement.innerHTML += card;
        });
    }

    // === STEP 4: REAL-TIME DATA LISTENER ===
    onSnapshot(collection(db, "eateries"), (snapshot) => {
        customerLoader.style.display = 'none';
        adminLoader.style.display = 'none';
        renderEateryList(customerEateryList, snapshot.docs, false);
        renderEateryList(adminEateryList, snapshot.docs, true);
    });

    // === STEP 5: NAVIGATION LOGIC ===
    gotoAdminLink.addEventListener('click', (e) => {
        e.preventDefault();
        customerPage.classList.add('hidden');
        adminPanel.classList.remove('hidden');
    });

    gotoCustomerLink.addEventListener('click', (e) => {
        e.preventDefault();
        adminPanel.classList.add('hidden');
        customerPage.classList.remove('hidden');
    });

    // === STEP 6: ADMIN PANEL FUNCTIONALITY ===
    adminEateryList.addEventListener('click', async (event) => {
        if (event.target.tagName === 'BUTTON') {
            const card = event.target.closest('.eatery-card');
            const id = card.dataset.id;
            const eateryRef = doc(db, 'eateries', id);
            const newStatus = event.target.classList.contains('open-btn');
            await updateDoc(eateryRef, { isOpen: newStatus, lastUpdated: serverTimestamp() });
        }
    });

    addEateryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newNameInput = document.getElementById('new-eatery-name');
        if (newNameInput.value.trim() === '') return;
        await addDoc(collection(db, "eateries"), { name: newNameInput.value, isOpen: false, lastUpdated: serverTimestamp() });
        newNameInput.value = '';
    });

    // === STEP 7: SEARCH FUNCTIONALITY ===
    function filterList(searchTerm, listContainer) {
        const eateryCards = listContainer.querySelectorAll('.eatery-card');
        eateryCards.forEach(card => {
            const name = card.querySelector('h2').textContent.toLowerCase();
            card.style.display = name.includes(searchTerm) ? 'flex' : 'none';
        });
    }
    customerSearchBar.addEventListener('keyup', (e) => filterList(e.target.value.toLowerCase(), customerEateryList));
    adminSearchBar.addEventListener('keyup', (e) => filterList(e.target.value.toLowerCase(), adminEateryList));

}); // <-- The closing bracket for our DOMContentLoaded fix

