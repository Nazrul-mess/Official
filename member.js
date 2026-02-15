const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};


// Database operations for members
const memberDB = {
    getAll: async () => {
        try {
            const response = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            return response.data.record.members || {
                present: [],
                previous: []
            };
        } catch (error) {
            console.error("Error fetching members:", error);
            return {
                present: [],
                previous: []
            };
        }
    }
};

// Function to Populate Table
async function populateTable(members) {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = ''; // Clear previous rows

    members.forEach((member, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${member.name}</td>
            <td>${member.dept}</td>
            <td>${member.regNo}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Function to Switch Between Present and Previous Members
async function showMembers(type) {
    const { present, previous } = await memberDB.getAll();
    const tableTitle = document.getElementById('tableTitle');
    
    if (type === 'present') {
        tableTitle.textContent = 'Nazrul Mess Present Members';
        await populateTable(present);
    } else {
        tableTitle.textContent = 'Nazrul Mess Previous Members';
        await populateTable(previous);
    }

    // Toggle active button styles
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => button.classList.remove('active-button'));
    
    const activeIndex = type === 'present' ? 0 : 1;
    buttons[activeIndex].classList.add('active-button');
}

// Initialize database structure if needed
async function initializeMemberData() {
    try {
        const currentData = await axios.get(API_URL, {
            headers: { "X-Access-Key": ACCESS_KEY }
        });
        
        if (!currentData.data.record.members) {
            await axios.put(API_URL, 
                { ...currentData.data.record, members: { present: [], previous: [] } },
                { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        console.error("Error initializing member data:", error);
    }
}

// Load Present Members by Default
window.addEventListener('DOMContentLoaded', async () => {
    await initializeMemberData();
    await showMembers('present');
});

