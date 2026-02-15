// alumni.js (rewritten for direct JSONBin DB access)

const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

async function getDatabaseRecord() {
  const response = await axios.get(API_URL, {
    headers: { "X-Access-Key": ACCESS_KEY }
  });
  return response.data.record || {};
}

function getDriveThumbnailUrl(id) {
  return `https://drive.google.com/thumbnail?id=${id}&sz=s800`;
}

async function renderAlumniProfiles() {
  const profilesGrid = document.querySelector('.profiles-grid');
  if (!profilesGrid) return;

  try {
    const record = await getDatabaseRecord();
    const profiles = record.alumni || [];

    profilesGrid.innerHTML = profiles.map(profile => `
      <section class="profile-container">
        <div class="profile-details">
          <img src="${getDriveThumbnailUrl(profile.id)}" 
               alt="${profile.name}" class="profile-image">
          <div class="profile-info">
            <h3>${profile.name}</h3>
            <p><b>${profile.degree}</b></p>
            <p>Vill/City: <b>${profile.village}</b><br>
               P.O: <b>${profile.postOffice}</b><br>
               Dist: <b>${profile.district}</b><br>
               State: <b>${profile.state}</b></p>
            <p>Profession: <b>${profile.profession}</b></p>
          </div>
        </div>
      </section>
    `).join('');
  } catch (error) {
    console.error("Error loading alumni profiles:", error);
    profilesGrid.innerHTML = '<p>Failed to load alumni profiles. Please try again later.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderAlumniProfiles();

  window.addEventListener('storage', (event) => {
    if (event.key === 'database-updated') {
      renderAlumniProfiles();
      console.log('Alumni updated from sync');
    }
  });
});
