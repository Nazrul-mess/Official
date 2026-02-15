const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};


const galleryDB = {
  // Get all gallery items
  getAll: async () => {
    try {
      const response = await axios.get(API_URL, {
        headers: { "X-Access-Key": ACCESS_KEY }
      });
      return response.data.record.gallery || [];
    } catch (error) {
      console.error("Error fetching gallery items:", error);
      return [];
    }
  },

  // Add new gallery item
  add: async (item) => {
    try {
      const currentData = await axios.get(API_URL, {
        headers: { "X-Access-Key": ACCESS_KEY }
      });
      
      const updatedGallery = [...(currentData.data.record.gallery || []), item];
      
      await axios.put(API_URL, 
        { ...currentData.data.record, gallery: updatedGallery },
        { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
      );
      
      return true;
    } catch (error) {
      console.error("Error adding gallery item:", error);
      return false;
    }
  },

  // Delete gallery item
  delete: async (index) => {
    try {
      const currentData = await axios.get(API_URL, {
        headers: { "X-Access-Key": ACCESS_KEY }
      });
      
      const updatedGallery = [...currentData.data.record.gallery];
      updatedGallery.splice(index, 1);
      
      await axios.put(API_URL, 
        { ...currentData.data.record, gallery: updatedGallery },
        { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
      );
      
      return true;
    } catch (error) {
      console.error("Error deleting gallery item:", error);
      return false;
    }
  }
};

// Generate thumbnail URL
function generateCover() {
  const itemType = document.getElementById('itemType').value;
  const itemLink = document.getElementById('itemLink').value.trim();
  let thumbnailUrl = '';

  if (itemType === 'video') {
    if (itemLink.includes('youtube.com') || itemLink.includes('youtu.be')) {
      let videoId = '';
      if (itemLink.includes('v=')) {
        videoId = itemLink.split('v=')[1].split('&')[0];
      } else if (itemLink.includes('youtu.be/')) {
        videoId = itemLink.split('youtu.be/')[1].split('?')[0];
      }
      if (videoId) {
        thumbnailUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
      }
    } else if (itemLink.includes('drive.google.com')) {
      const match = itemLink.match(/\/d\/(.*?)\//);
      if (match && match[1]) {
        thumbnailUrl = `https://drive.google.com/thumbnail?id=${match[1]}&sz=s800`;
      }
    }
  } else if (itemType === 'image') {
    if (itemLink.includes('drive.google.com')) {
      const match = itemLink.match(/\/d\/(.*?)\//);
      if (match && match[1]) {
        thumbnailUrl = `https://drive.google.com/thumbnail?id=${match[1]}&sz=s800`;
      }
    } else {
      thumbnailUrl = itemLink;
    }
  }

  return thumbnailUrl;
}

// Load and display gallery items
async function loadItems() {
  try {
    const items = await galleryDB.getAll();
    const itemList = document.getElementById('itemList');
    itemList.innerHTML = '';

    items.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.onclick = () => openModal(item);
      card.innerHTML = `
        <img src="${item.cover || getDefaultCover(item.type)}" alt="Cover" class="preview-image">
        <p>${item.title}</p>
        <p><small>${item.type.toUpperCase()}</small></p>
        <button class="delete-btn" data-index="${index}" onclick="event.stopPropagation(); deleteItem(${index})">✖</button>
      `;
      itemList.appendChild(card);
    });
  } catch (error) {
    console.error("Error loading items:", error);
    alert("Failed to load gallery items. Please refresh the page.");
  }
}

// // Open modal with item details
// function openModal(item) {
//   const modal = document.getElementById('itemModal');
//   const modalContent = document.getElementById('modalContent');

//   modalContent.innerHTML = `
//     <h2>${item.title}</h2>
//     ${item.link}
//   `;
//   modal.style.display = 'block';

//   document.getElementById('closeModal').onclick = function() {
//     modal.style.display = 'none';
//   };

//   // Close when clicking outside
//   window.onclick = function(event) {
//     if (event.target === modal) {
//       modal.style.display = 'none';
//     }
//   };
// }

// Get default cover image
function getDefaultCover(type) {
  return type === 'video' 
    ? 'https://i.ibb.co/6n0hLqV/video-placeholder.png'
    : 'https://i.ibb.co/0jQ58PY/book-placeholder.png';
}

// Add new gallery item
async function addItem() {
  const itemLink = document.getElementById('itemLink').value.trim();
  const itemTitle = document.getElementById('itemTitle').value.trim();
  const itemType = document.getElementById('itemType').value;
  const coverLink = generateCover();

  if (!itemLink || !itemTitle) {
    alert('Please fill all required fields!');
    return;
  }

  let finalLink = itemLink;
  
  if (itemType === 'video') {
    if (itemLink.includes('youtube.com') || itemLink.includes('youtu.be')) {
      finalLink = itemLink
        .replace('watch?v=', 'embed/')
        .replace('youtu.be/', 'youtube.com/embed/');
      finalLink = `<iframe width="100%" height="315" src="${finalLink}" frameborder="0" allowfullscreen></iframe>`;
    } else if (itemLink.includes('drive.google.com')) {
      const match = itemLink.match(/\/d\/(.*?)\//);
      if (match && match[1]) {
        finalLink = `<iframe src="https://drive.google.com/file/d/${match[1]}/preview" width="640" height="480" allow="autoplay"></iframe>`;
      }
    }
  }

  const newItem = {
    cover: coverLink || getDefaultCover(itemType),
    link: itemType === 'image' ? itemLink : finalLink,
    title: itemTitle,
    type: itemType,
    addedAt: new Date().toISOString()
  };

  const success = await galleryDB.add(newItem);
  if (success) {
    document.getElementById('itemLink').value = '';
    document.getElementById('itemTitle').value = '';
    await loadItems();
    alert('Item added successfully!');
  } else {
    alert('Failed to add item. Please try again.');
  }
}

// Delete gallery item
async function deleteItem(index) {
  if (confirm('Are you sure you want to delete this item?')) {
    const success = await galleryDB.delete(index);
    if (success) {
      await loadItems();
      alert('Item deleted successfully!');
    } else {
      alert('Failed to delete item. Please try again.');
    }
  }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async () => {
  await loadItems();
});