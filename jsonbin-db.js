// Configuration
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

const SYNC_EVENT_NAME = 'database-updated';
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Base database operations with enhanced error handling and retries
const db = {
  /**
   * Get the entire database record with retry logic
   */
  getRecord: async () => {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await axios.get(API_URL, {
          headers: { "X-Access-Key": ACCESS_KEY }
        });
        return response.data.record || {};
      } catch (error) {
        console.error(`Attempt ${attempt} failed to fetch database record:`, error);
        if (attempt === MAX_RETRIES) {
          console.error("Max retries reached, returning empty record");
          return {};
        }
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      }
    }
  },

  /**
   * Update the entire database record with retry logic
   */
  updateRecord: async (newRecord) => {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        await axios.put(API_URL, newRecord, {
          headers: { 
            "X-Access-Key": ACCESS_KEY, 
            "Content-Type": "application/json",
            "X-Bin-Versioning": "false" // Disable versioning to prevent bin bloat
          }
        });
        this.triggerSync();
        return true;
      } catch (error) {
        console.error(`Attempt ${attempt} failed to update database:`, error);
        if (attempt === MAX_RETRIES) {
          console.error("Max retries reached, update failed");
          return false;
        }
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      }
    }
  },

  /**
   * Helper function to update a specific collection
   */
  updateCollection: async (collectionName, collectionData) => {
    try {
      const currentRecord = await this.getRecord();
      const newRecord = {
        ...currentRecord,
        [collectionName]: collectionData
      };
      return await this.updateRecord(newRecord);
    } catch (error) {
      console.error("Error updating collection:", error);
      return false;
    }
  },

  /**
   * Trigger synchronization across all tabs
   */
  triggerSync: () => {
    try {
      localStorage.setItem(SYNC_EVENT_NAME, Date.now());
    } catch (error) {
      console.error("Error triggering sync:", error);
    }
  },

  /**
   * Setup synchronization listener
   */
  setupSyncListener: (callback) => {
    const handler = (event) => {
      if (event.key === SYNC_EVENT_NAME) {
        console.log("Sync event received");
        callback();
      }
    };
    
    window.addEventListener('storage', handler);
    
    // Return cleanup function
    return () => window.removeEventListener('storage', handler);
  },

  /**
   * Initialize database with default structure if empty
   */
  initialize: async () => {
    try {
      const current = await this.getRecord();
      if (!current || Object.keys(current).length === 0) {
        const defaultData = {
          admin: {
            username: "Admin@",
            password: "1234"
          },
          homeImages: [],
          alumni: [],
          gallery: [],
          library: [],
          members: {
            present: [],
            previous: []
          },
          management: {
            "Mess Super": "Md Abdul Aziz",
            "Vice Mess Super": "Sainul Mondal",
            "Meal Manager": "Md Abdul Aziz",
            "Water Manager": "Shamim Shaikh",
            "Cleaning Manager": "Sarwar Rahaman"
          }
        };
        return await this.updateRecord(defaultData);
      }
      return true;
    } catch (error) {
      console.error("Database initialization failed:", error);
      return false;
    }
  }
};

// Admin database operations
const adminDB = {
  getCredentials: async () => {
    const record = await db.getRecord();
    return record.admin || {
      username: "Admin@",
      password: "1234"
    };
  },

  updateCredentials: async (newCredentials) => {
    return await db.updateCollection('admin', newCredentials);
  },

  verifyLogin: async (username, password) => {
    const credentials = await adminDB.getCredentials();
    return username === credentials.username && password === credentials.password;
  }
};

// Alumni database operations
const alumniDB = {
  getAll: async () => {
    const record = await db.getRecord();
    return record.alumni || [];
  },

  add: async (profile) => {
    const currentAlumni = await alumniDB.getAll();
    const updatedAlumni = [...currentAlumni, profile];
    return await db.updateCollection('alumni', updatedAlumni);
  },

  update: async (index, profile) => {
    const currentAlumni = await alumniDB.getAll();
    if (index < 0 || index >= currentAlumni.length) return false;
    
    const updatedAlumni = [...currentAlumni];
    updatedAlumni[index] = profile;
    return await db.updateCollection('alumni', updatedAlumni);
  },

  delete: async (index) => {
    const currentAlumni = await alumniDB.getAll();
    if (index < 0 || index >= currentAlumni.length) return false;
    
    const updatedAlumni = [...currentAlumni];
    updatedAlumni.splice(index, 1);
    return await db.updateCollection('alumni', updatedAlumni);
  }
};

// Gallery database operations
const galleryDB = {
  getAll: async () => {
    const record = await db.getRecord();
    return record.gallery || [];
  },

  add: async (item) => {
    const currentGallery = await galleryDB.getAll();
    const updatedGallery = [...currentGallery, item];
    return await db.updateCollection('gallery', updatedGallery);
  },

  delete: async (index) => {
    const currentGallery = await galleryDB.getAll();
    if (index < 0 || index >= currentGallery.length) return false;
    
    const updatedGallery = [...currentGallery];
    updatedGallery.splice(index, 1);
    return await db.updateCollection('gallery', updatedGallery);
  }
};

// Library database operations
const libraryDB = {
  getAll: async () => {
    const record = await db.getRecord();
    return record.library || [];
  },

  add: async (item) => {
    const currentLibrary = await libraryDB.getAll();
    const updatedLibrary = [...currentLibrary, item];
    return await db.updateCollection('library', updatedLibrary);
  },

  delete: async (index) => {
    const currentLibrary = await libraryDB.getAll();
    if (index < 0 || index >= currentLibrary.length) return false;
    
    const updatedLibrary = [...currentLibrary];
    updatedLibrary.splice(index, 1);
    return await db.updateCollection('library', updatedLibrary);
  }
};

// Home images database operations
const homeImagesDB = {
  getAll: async () => {
    const record = await db.getRecord();
    return record.homeImages || [];
  },

  add: async (imageUrl) => {
    const currentImages = await homeImagesDB.getAll();
    const newImage = {
      url: imageUrl,
      addedAt: new Date().toISOString()
    };
    const updatedImages = [...currentImages, newImage];
    return await db.updateCollection('homeImages', updatedImages);
  },

  delete: async (index) => {
    const currentImages = await homeImagesDB.getAll();
    if (index < 0 || index >= currentImages.length) return false;
    
    const updatedImages = [...currentImages];
    updatedImages.splice(index, 1);
    return await db.updateCollection('homeImages', updatedImages);
  }
};

// Members database operations
const membersDB = {
  getAll: async () => {
    const record = await db.getRecord();
    return record.members || {
      present: [],
      previous: []
    };
  },

  saveAll: async (members) => {
    return await db.updateCollection('members', members);
  }
};

// Management database operations
const managementDB = {
  get: async () => {
    const record = await db.getRecord();
    return record.management || {
      "Mess Super": "Md Abdul Aziz",
      "Vice Mess Super": "Sainul Mondal",
      "Meal Manager": "Md Abdul Aziz",
      "Water Manager": "Shamim Shaikh",
      "Cleaning Manager": "Sarwar Rahaman"
    };
  },

  update: async (newData) => {
    return await db.updateCollection('management', newData);
  }
};

// Dashboard data loader with synchronization
async function loadDashboardData() {
  try {
    const record = await db.getRecord();
    
    // Update member counts
    const presentMembers = record.members?.present || [];
    const previousMembers = record.members?.previous || [];
    document.getElementById('memberCount')?.textContent = presentMembers.length;
    document.getElementById('locationCount')?.textContent = 1;
    document.getElementById('studentCount')?.textContent = presentMembers.length + previousMembers.length;
    
    // Update management section
    const managementData = record.management || await managementDB.get();
    updateManagementDisplay(managementData);
    
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    // Fallback to default values
    document.getElementById('memberCount')?.textContent = 0;
    document.getElementById('locationCount')?.textContent = 1;
    document.getElementById('studentCount')?.textContent = 0;
    updateManagementDisplay(await managementDB.get());
  }
}

function updateManagementDisplay(managementData) {
  const managementSection = document.getElementById('currentManagement');
  if (!managementSection) return;

  managementSection.innerHTML = '';
  Object.entries(managementData).forEach(([position, name]) => {
    const p = document.createElement('p');
    p.innerHTML = `${position} : <b>${name || "Not Set"}</b>`;
    managementSection.appendChild(p);
  });
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async () => {
  await db.initialize();
  await loadDashboardData();
  
  // Setup dashboard sync listener
  db.setupSyncListener(loadDashboardData);
});

// Export all database operations
export {
  db,
  adminDB,
  homeImagesDB,
  alumniDB,
  galleryDB,
  libraryDB,
  membersDB,
  managementDB,
  loadDashboardData
};