
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

let currentProfileIndex = -1;

function extractDriveId(url) {
  if (!url) return '';
  if (!url.includes('drive.google.com')) return url.trim();
  const matches = url.match(/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?id=|thumbnail\?id=)([^\/\?&]+)/);
  return matches ? matches[1] : '';
}

function isValidDriveId(id) {
  return id && id.length > 10 && !id.includes(' ') && !id.includes('/');
}

function getDriveThumbnailUrl(id) {
  return isValidDriveId(id) ? `https://drive.google.com/thumbnail?id=${id}&sz=800` : "https://via.placeholder.com/150";
}

function openAddModal() {
  document.getElementById('addModal').style.display = 'flex';
}

function closeAddModal() {
  document.getElementById('addModal').style.display = 'none';
  document.getElementById('addForm').reset();
  document.getElementById('addImagePreview').src = "https://via.placeholder.com/150";
}

function openEditModal(button) {
  const index = parseInt(button.getAttribute('data-index'), 10);
  currentProfileIndex = index;
  const section = button.closest('.profile-container');
  const profile = {
    id: section.querySelector('.profile-image').src.match(/id=([^&]+)/)[1],
    name: section.querySelector('h3').textContent,
    degree: section.querySelector('p:nth-of-type(1) b').textContent,
    village: section.querySelector('p:nth-of-type(2) b:nth-of-type(1)').textContent,
    postOffice: section.querySelector('p:nth-of-type(2) b:nth-of-type(2)').textContent,
    district: section.querySelector('p:nth-of-type(2) b:nth-of-type(3)').textContent,
    state: section.querySelector('p:nth-of-type(2) b:nth-of-type(4)').textContent,
    profession: section.querySelector('p:nth-of-type(3) b').textContent
  };

  document.getElementById('editGoogleDriveId').value = profile.id;
  document.getElementById('editName').value = profile.name;
  document.getElementById('editDegree').value = profile.degree;
  document.getElementById('editVillage').value = profile.village;
  document.getElementById('editPostOffice').value = profile.postOffice;
  document.getElementById('editDistrict').value = profile.district;
  document.getElementById('editState').value = profile.state;
  document.getElementById('editProfession').value = profile.profession;
  document.getElementById('editImagePreview').src = getDriveThumbnailUrl(profile.id);
  document.getElementById('editModal').style.display = 'flex';
}

function closeEditModal() {
  document.getElementById('editModal').style.display = 'none';
  document.getElementById('editForm').reset();
  currentProfileIndex = -1;
  document.getElementById('editImagePreview').src = "https://via.placeholder.com/150";
}

async function getDatabaseRecord() {
  const res = await axios.get(API_URL, { headers: { "X-Access-Key": ACCESS_KEY } });
  return res.data.record || {};
}

async function updateDatabaseRecord(record) {
  await axios.put(API_URL, record, { headers: HEADERS });
}

async function displayAlumniProfiles() {
  const grid = document.getElementById('alumniProfiles');
  try {
    const record = await getDatabaseRecord();
    const profiles = record.alumni || [];
    grid.innerHTML = profiles.map((p, i) => `
      <section class="profile-container">
        <div class="profile-details">
          <img src="${getDriveThumbnailUrl(p.id)}" class="profile-image" alt="${p.name}">
          <div class="profile-info">
            <h3>${p.name}</h3>
            <p><b>${p.degree}</b></p>
            <p>Vill/City: <b>${p.village}</b><br>P.O: <b>${p.postOffice}</b><br>Dist: <b>${p.district}</b><br>State: <b>${p.state}</b></p>
            <p>Profession: <b>${p.profession}</b></p>
          </div>
        </div>
        <div class="profile-actions">
          <button class="action-btn edit-btn" data-index="${i}" onclick="openEditModal(this)">Edit</button>
          <button class="action-btn delete-btn" data-index="${i}" onclick="deleteProfile(this)">Delete</button>
        </div>
      </section>`).join('');
  } catch (e) {
    console.error("Display error:", e);
    grid.innerHTML = '<p>Failed to load profiles.</p>';
  }
}

async function addProfile(event) {
  event.preventDefault();
  const driveId = extractDriveId(document.getElementById('addGoogleDriveId').value);
  if (!isValidDriveId(driveId)) return alert("Invalid Drive ID");
  const newProfile = {
    id: driveId,
    name: document.getElementById('addName').value.trim(),
    degree: document.getElementById('addDegree').value.trim(),
    village: document.getElementById('addVillage').value.trim(),
    postOffice: document.getElementById('addPostOffice').value.trim(),
    district: document.getElementById('addDistrict').value.trim(),
    state: document.getElementById('addState').value.trim(),
    profession: document.getElementById('addProfession').value.trim()
  };

  const record = await getDatabaseRecord();
  const alumni = record.alumni || [];
  alumni.push(newProfile);
  await updateDatabaseRecord({ ...record, alumni });
  closeAddModal();
  await displayAlumniProfiles();
  alert("Profile added successfully");
}

async function updateProfile(event) {
  event.preventDefault();
  const driveId = extractDriveId(document.getElementById('editGoogleDriveId').value);
  if (!isValidDriveId(driveId)) return alert("Invalid Drive ID");
  const updated = {
    id: driveId,
    name: document.getElementById('editName').value.trim(),
    degree: document.getElementById('editDegree').value.trim(),
    village: document.getElementById('editVillage').value.trim(),
    postOffice: document.getElementById('editPostOffice').value.trim(),
    district: document.getElementById('editDistrict').value.trim(),
    state: document.getElementById('editState').value.trim(),
    profession: document.getElementById('editProfession').value.trim()
  };

  const record = await getDatabaseRecord();
  const alumni = record.alumni || [];
  alumni[currentProfileIndex] = updated;
  await updateDatabaseRecord({ ...record, alumni });
  closeEditModal();
  await displayAlumniProfiles();
  alert("Profile updated successfully");
}

async function deleteProfile(button) {
  if (!confirm("Delete this profile?")) return;
  const index = parseInt(button.getAttribute('data-index'), 10);
  const record = await getDatabaseRecord();
  const alumni = record.alumni || [];
  alumni.splice(index, 1);
  await updateDatabaseRecord({ ...record, alumni });
  await displayAlumniProfiles();
  alert("Profile deleted successfully");
}

function updateImagePreview(inputId, imgId) {
  const id = extractDriveId(document.getElementById(inputId).value);
  document.getElementById(imgId).src = getDriveThumbnailUrl(id);
}

window.onclick = (e) => {
  if (e.target.classList.contains('modal')) {
    closeAddModal();
    closeEditModal();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('addForm').addEventListener('submit', addProfile);
  document.getElementById('editForm').addEventListener('submit', updateProfile);
  displayAlumniProfiles();
});
