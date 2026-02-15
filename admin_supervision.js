
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

// Fixed management positions
const fixedPositions = [
    "Mess Super",
    "Vice Mess Super",
    "Meal Manager",
    "Water Manager",
    "Cleaning Manager"
];

// Default management data
const DEFAULT_MANAGEMENT = {
    "Mess Super": "Md Abdul Aziz",
    "Vice Mess Super": "Sainul Mondal",
    "Meal Manager": "Md Abdul Aziz",
    "Water Manager": "Shamim Shaikh",
    "Cleaning Manager": "Sarwar Rahaman"
};

// Database operations for management
const managementDB = {
    get: async () => {
        try {
            const response = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            return response.data.record.management || DEFAULT_MANAGEMENT;
        } catch (error) {
            console.error("Error fetching management data:", error);
            return DEFAULT_MANAGEMENT;
        }
    },

    update: async (newData) => {
        try {
            const currentData = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            
            await axios.put(API_URL, 
                { ...currentData.data.record, management: newData },
                { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
            );
            return true;
        } catch (error) {
            console.error("Error updating management data:", error);
            return false;
        }
    }
};

// Display the management positions and their assigned members
async function displayManagement() {
    const management = await managementDB.get();
    const displayDiv = document.getElementById('managementDisplay');
    displayDiv.innerHTML = '';
    
    fixedPositions.forEach(position => {
        const managerDiv = document.createElement('div');
        managerDiv.className = 'manager-item';
        managerDiv.innerHTML = `
            <strong>${position}:</strong> ${management[position] || "Not Set"}
        `;
        displayDiv.appendChild(managerDiv);
    });
}

// Handle form submission
document.getElementById('updateForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const position = document.getElementById('positionSelect').value;
    const managerName = document.getElementById('managerName').value.trim();
    
    if (!position || !managerName) {
        alert("Please select a position and enter a manager name.");
        return;
    }

    const management = await managementDB.get();
    management[position] = managerName;
    
    const success = await managementDB.update(management);
    
    if (success) {
        await displayManagement();
        this.reset();
        alert(`${position} updated successfully to ${managerName}`);
        triggerDataReload();
    } else {
        alert("Failed to update management. Please try again.");
    }
});

// Auto-fill current manager when position is selected
document.getElementById('positionSelect').addEventListener('change', async function() {
    const position = this.value;
    if (position) {
        const management = await managementDB.get();
        document.getElementById('managerName').value = management[position] || '';
    }
});

// Initialize database structure if needed
async function initializeManagementData() {
    try {
        const currentData = await axios.get(API_URL, {
            headers: { "X-Access-Key": ACCESS_KEY }
        });
        
        if (!currentData.data.record.management) {
            await axios.put(API_URL, 
                { ...currentData.data.record, management: DEFAULT_MANAGEMENT },
                { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        console.error("Error initializing management data:", error);
    }
}

// Function to trigger data reload in other tabs
function triggerDataReload() {
    localStorage.setItem('reloadSupervision', new Date().getTime());
}

// Initialize page
window.addEventListener('DOMContentLoaded', async function() {
    await initializeManagementData();
    await displayManagement();
});


