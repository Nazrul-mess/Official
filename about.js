
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

// Fixed management positions
const fixedManagementPositions = [
    "Mess Super",
    "Vice Mess Super", 
    "Meal Manager",
    "Water Manager",
    "Cleaning Manager"
];

// Function to load and display counts and management data
async function loadData() {
    try {
        const response = await axios.get(API_URL, {
            headers: { "X-Access-Key": ACCESS_KEY }
        });
        const data = response.data.record;

        // Update member counts
        const presentMembers = data.members?.present || [];
        const previousMembers = data.members?.previous || [];
        document.getElementById('memberCount').textContent = presentMembers.length;
        document.getElementById('locationCount').textContent = 1; // Fixed location count
        document.getElementById('studentCount').textContent = presentMembers.length + previousMembers.length;

        // Update management section
        const managementData = data.management || {
            "Mess Super": "Md Abdul Aziz",
            "Vice Mess Super": "Sainul Mondal",
            "Meal Manager": "Md Abdul Aziz",
            "Water Manager": "Shamim Shaikh",
            "Cleaning Manager": "Sarwar Rahaman"
        };

        const managementSection = document.getElementById('currentManagement');
        if (managementSection) {
            managementSection.innerHTML = '';
            fixedManagementPositions.forEach(position => {
                const p = document.createElement('p');
                p.innerHTML = `${position} : <b>${managementData[position] || "Not Set"}</b>`;
                managementSection.appendChild(p);
            });
        }

    } catch (error) {
        console.error("Error loading data:", error);
        // Fallback to default values
        document.getElementById('memberCount').textContent = 0;
        document.getElementById('locationCount').textContent = 1;
        document.getElementById('studentCount').textContent = 0;

        const managementSection = document.getElementById('currentManagement');
        if (managementSection) {
            managementSection.innerHTML = '';
            fixedManagementPositions.forEach(position => {
                const p = document.createElement('p');
                p.innerHTML = `${position} : <b>Not Available</b>`;
                managementSection.appendChild(p);
            });
        }
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadData();
});


