const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

// Constants
const MEMBER_REGEX = /^NAZM2K16(\d{4})$/;
const INITIAL_PRESENT_MEMBERS = [];

// State variables
let editIndex = null;
let editType = null; // 'present' or 'previous'

// Database operations
const memberDB = {
    getAll: async () => {
        try {
            const response = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            return response.data.record.members || {
                present: [...INITIAL_PRESENT_MEMBERS],
                previous: []
            };
        } catch (error) {
            console.error("Error fetching members:", error);
            return {
                present: [...INITIAL_PRESENT_MEMBERS],
                previous: []
            };
        }
    },

    saveAll: async (members) => {
        try {
            const currentData = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            
            await axios.put(API_URL, 
                { ...currentData.data.record, members },
                { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
            );
            return true;
        } catch (error) {
            console.error("Error saving members:", error);
            return false;
        }
    }
};

// Initialize members data from database
async function initializeMembersData() {
    const { present, previous } = await memberDB.getAll();
    return { present, previous };
}

// Load and display all members
async function loadMembers() {
    const { present, previous } = await initializeMembersData();
    
    renderMembersTable('presentTableBody', present, true);
    renderMembersTable('previousTableBody', previous, false);
    
    updateMemberCounts(present, previous);
}

// Render members table
function renderMembersTable(tableId, members, showDelete) {
    const tableBody = document.getElementById(tableId);
    tableBody.innerHTML = '';

    members.forEach((member, index) => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHtml(member.name)}</td>
            <td>${escapeHtml(member.dept)}</td>
            <td>${member.regNo}</td>
            <td class="actions">
                <button class="edit-btn" onclick="startEditMember(${index}, '${showDelete ? 'present' : 'previous'}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                ${showDelete ? `
                    <button class="delete-btn" onclick="deletePresentMember(${index})">
                        <i class="fas fa-user-minus"></i> Delete
                    </button>
                ` : `
                    <button class="delete-btn" onclick="deletePreviousMember(${index})">
                        <i class="fas fa-user-minus"></i> Delete
                    </button>
                `}
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}



// Update member count displays
async function updateMemberCounts(present, previous) {
    const counts = await getMemberCounts();
    document.getElementById('presentCount').textContent = counts.present;
    document.getElementById('previousCount').textContent = counts.previous;
    document.getElementById('totalCount').textContent = counts.present + counts.previous;
}

async function getMemberCounts() {
    const { present, previous } = await memberDB.getAll();
    return {
        present: present.length,
        previous: previous.length
    };
}

// Add new present member
async function addPresentMember() {
    const name = document.getElementById('memberName').value.trim();
    const dept = document.getElementById('memberDept').value.trim();

    if (!name || !dept) {
        showAlert('Please fill both Name and Department fields.', 'error');
        return;
    }

    const { present, previous } = await memberDB.getAll();
    
    // Check for duplicate name
    if (isDuplicateMember(name, present, previous)) {
        showAlert('A member with this name already exists!', 'error');
        return;
    }

    const newRegNo = generateNewRegNo(present.concat(previous));
    
    present.push({ name, dept, regNo: newRegNo });
    const success = await memberDB.saveAll({ present, previous });
    
    if (success) {
        document.getElementById('memberName').value = '';
        document.getElementById('memberDept').value = '';
        await loadMembers();
        showAlert(`Present member added successfully! New Reg No: ${newRegNo}`, 'success');
    } else {
        showAlert('Failed to save member. Please try again.', 'error');
    }
}

// Generate new registration number
function generateNewRegNo(allMembers) {
    let maxNumber = 0;
    
    allMembers.forEach(member => {
        const match = member.regNo.match(MEMBER_REGEX);
        if (match) {
            const num = parseInt(match[1]);
            if (num > maxNumber) maxNumber = num;
        }
    });
    
    return `NAZM2K16${String(maxNumber + 1).padStart(4, '0')}`;
}

// Check for duplicate member name
function isDuplicateMember(name, presentMembers, previousMembers) {
    const allMembers = presentMembers.concat(previousMembers);
    return allMembers.some(member => 
        member.name.toLowerCase() === name.toLowerCase()
    );
}

// Delete present member (move to previous)
async function deletePresentMember(index) {
    if (confirm('Are you sure you want to move this member to Previous Members?')) {
        const { present, previous } = await memberDB.getAll();
        
        if (index >= 0 && index < present.length) {
            const [removedMember] = present.splice(index, 1);
            previous.push(removedMember);
            
            const success = await memberDB.saveAll({ present, previous });
            
            if (success) {
                await loadMembers();
                showAlert('Member moved to Previous Members.', 'success');
            } else {
                showAlert('Failed to move member. Please try again.', 'error');
            }
        }
    }
}

// Add this new function to handle deleting previous members permanently
async function deletePreviousMember(index) {
    if (confirm('Are you sure you want to PERMANENTLY delete this member?')) {
        const { present, previous } = await memberDB.getAll();
        
        if (index >= 0 && index < previous.length) {
            previous.splice(index, 1);
            
            const success = await memberDB.saveAll({ present, previous });
            
            if (success) {
                await loadMembers();
                showAlert('Member deleted permanently.', 'success');
            } else {
                showAlert('Failed to delete member. Please try again.', 'error');
            }
        }
    }
}

// Start editing a member
async function startEditMember(index, type) {
    const { present, previous } = await memberDB.getAll();
    const members = type === 'present' ? present : previous;
    
    if (index >= 0 && index < members.length) {
        const member = members[index];
        
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberDept').value = member.dept;
        
        editIndex = index;
        editType = type;
        
        const btn = document.getElementById('mainButton');
        btn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        btn.onclick = saveEditedMember;
        
        // Scroll to form
        document.getElementById('memberForm').scrollIntoView({ behavior: 'smooth' });
    }
}

// Save edited member
async function saveEditedMember() {
    const name = document.getElementById('memberName').value.trim();
    const dept = document.getElementById('memberDept').value.trim();

    if (!name || !dept) {
        showAlert('Please fill both fields.', 'error');
        return;
    }

    if (editIndex !== null && editType !== null) {
        const { present, previous } = await memberDB.getAll();
        const members = editType === 'present' ? present : previous;
        
        if (editIndex >= 0 && editIndex < members.length) {
            // Check if name was changed and if new name is duplicate
            if (members[editIndex].name !== name) {
                const otherMembers = editType === 'present' ? previous : present;
                
                if (isDuplicateMember(name, members, otherMembers)) {
                    showAlert('A member with this name already exists!', 'error');
                    return;
                }
            }
            
            members[editIndex].name = name;
            members[editIndex].dept = dept;
            
            const success = await memberDB.saveAll({ present, previous });
            
            if (success) {
                document.getElementById('memberName').value = '';
                document.getElementById('memberDept').value = '';
                editIndex = null;
                editType = null;
                
                const btn = document.getElementById('mainButton');
                btn.innerHTML = '<i class="fas fa-user-plus"></i> Add Present Member';
                btn.onclick = addPresentMember;
                
                await loadMembers();
                showAlert('Member updated successfully!', 'success');
            } else {
                showAlert('Failed to update member. Please try again.', 'error');
            }
        }
    }
}

// Clear all members data
async function clearAllMembers() {
    if (confirm('Are you sure you want to clear ALL members data? This cannot be undone!')) {
        const success = await memberDB.saveAll({
            present: [...INITIAL_PRESENT_MEMBERS],
            previous: []
        });
        
        if (success) {
            await loadMembers();
            showAlert('All members data cleared!', 'success');
        } else {
            showAlert('Failed to clear data. Please try again.', 'error');
        }
    }
}

// Export members data to JSON file
async function exportMembersData() {
    const { present, previous } = await memberDB.getAll();
    
    const data = {
        presentMembers: present,
        previousMembers: previous,
        exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `nazm_members_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
}

// Helper function to escape HTML
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Show alert message
function showAlert(message, type) {
    const alertBox = document.createElement('div');
    alertBox.className = `alert ${type}`;
    alertBox.textContent = message;
    
    document.body.appendChild(alertBox);
    
    setTimeout(() => {
        alertBox.classList.add('fade-out');
        setTimeout(() => document.body.removeChild(alertBox), 300);
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    await loadMembers();
    
    // Set up form submission
    document.getElementById('memberForm').addEventListener('submit', function(e) {
        e.preventDefault();
        if (editIndex !== null) {
            saveEditedMember();
        } else {
            addPresentMember();
        }
    });
    
    // Set up export button
    document.getElementById('exportBtn').addEventListener('click', exportMembersData);
    
    // Set up clear button
    document.getElementById('clearBtn').addEventListener('click', clearAllMembers);
});

