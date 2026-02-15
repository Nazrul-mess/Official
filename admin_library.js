const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

const libraryDB = {
  // Get all library items
  getAll: async () => {
    try {
      const response = await axios.get(API_URL, {
        headers: { "X-Access-Key": ACCESS_KEY }
      });
      return response.data.record.library || [];
    } catch (error) {
      console.error("Error fetching library items:", error);
      return [];
    }
  },

  // Add new library item
  add: async (item) => {
    try {
      const currentData = await axios.get(API_URL, {
        headers: { "X-Access-Key": ACCESS_KEY }
      });
      
      const updatedLibrary = [...(currentData.data.record.library || []), item];
      
      await axios.put(API_URL, 
        { ...currentData.data.record, library: updatedLibrary },
        { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
      );
      
      return true;
    } catch (error) {
      console.error("Error adding library item:", error);
      return false;
    }
  },

  // Delete library item
  delete: async (index) => {
    try {
      const currentData = await axios.get(API_URL, {
        headers: { "X-Access-Key": ACCESS_KEY }
      });
      
      const updatedLibrary = [...currentData.data.record.library];
      updatedLibrary.splice(index, 1);
      
      await axios.put(API_URL, 
        { ...currentData.data.record, library: updatedLibrary },
        { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
      );
      
      return true;
    } catch (error) {
      console.error("Error deleting library item:", error);
      return false;
    }
  }
};

// Toggle cover input based on item type
function toggleCoverInput() {
  const itemType = document.getElementById('itemType').value;
  const coverUrlContainer = document.getElementById('coverUrlContainer');

  if (itemType === 'video') {
    coverUrlContainer.style.display = 'none';
    generateVideoCover();
  } else {
    coverUrlContainer.style.display = 'block';
  }
}

// Generate video cover from URL
function generateVideoCover() {
  const itemType = document.getElementById('itemType').value;
  if (itemType !== 'video') return;

  const videoUrl = document.getElementById('itemLink').value.trim();
  let thumbnailUrl = '';

  // YouTube thumbnail
  if (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
    let videoId = '';
    if (videoUrl.includes("v=")) {
      videoId = videoUrl.split('v=')[1].split('&')[0];
    } else if (videoUrl.includes("youtu.be/")) {
      videoId = videoUrl.split('youtu.be/')[1].split('?')[0];
    }

    if (videoId) {
      thumbnailUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
    }
  }
  // Google Drive thumbnail
  else if (videoUrl.includes("drive.google.com")) {
    const match = videoUrl.match(/\/d\/(.*?)\//) || videoUrl.match(/id=(.*?)(&|$)/);
    if (match && match[1]) {
      thumbnailUrl = `https://drive.google.com/thumbnail?id=${match[1]}&sz=s800`;
    }
  }

  if (thumbnailUrl) {
    document.getElementById('coverUrl').value = thumbnailUrl;
    document.getElementById('previewImage').src = thumbnailUrl;
    document.getElementById('imagePreview').style.display = 'block';
  } else {
    document.getElementById('coverUrl').value = '';
    document.getElementById('imagePreview').style.display = 'none';
  }
}

// Load and display library items
async function loadItems() {
  try {
    const items = await libraryDB.getAll();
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
    alert("Failed to load library items. Please refresh the page.");
  }
}

// Open modal with item details
function openModal(item) {
  const modal = document.getElementById('itemModal');
  const modalContent = document.getElementById('modalContent');

  modalContent.innerHTML = `
    <h2>${item.title}</h2>
    ${item.link}
  `;
  modal.style.display = 'block';

  document.getElementById('closeModal').onclick = function() {
    modal.style.display = 'none';
  };

  // Close when clicking outside
  window.onclick = function(event) {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  };
}

// Get default cover image
function getDefaultCover(type) {
  return type === 'video' 
    ? 'https://i.ibb.co/6n0hLqV/video-placeholder.png'
    : 'https://i.ibb.co/0jQ58PY/book-placeholder.png';
}

// Add new library item
async function addItem() {
  const itemLink = document.getElementById('itemLink').value.trim();
  const itemTitle = document.getElementById('itemTitle').value.trim();
  const itemType = document.getElementById('itemType').value;
  let coverLink = document.getElementById('coverUrl').value.trim();

  if (!itemLink || !itemTitle) {
    alert('Please fill all required fields!');
    return;
  }

  // For videos, require either YouTube or Google Drive link
  if (itemType === 'video' && 
      !itemLink.includes('youtube.com') && 
      !itemLink.includes('youtu.be') && 
      !itemLink.includes('drive.google.com')) {
    alert('Please provide a valid YouTube or Google Drive link for videos');
    return;
  }

  // For books, process cover image URL
  if (itemType === 'book') {
    // If it's a Google Drive link, format it properly
    if (coverLink.includes('drive.google.com')) {
      const match = coverLink.match(/\/d\/(.*?)\//) || coverLink.match(/id=(.*?)(&|$)/);
      if (match && match[1]) {
        coverLink = `https://drive.google.com/thumbnail?id=${match[1]}&sz=s800`;
        document.getElementById('coverUrl').value = coverLink;
        document.getElementById('previewImage').src = coverLink;
        // document.getElementById('imagePreview').style.display = 'block';
      }
    }
    
    // If no cover provided but book link is from Google Drive, use that
    if (!coverLink && itemLink.includes('drive.google.com')) {
      const match = itemLink.match(/\/d\/(.*?)\//) || itemLink.match(/id=(.*?)(&|$)/);
      if (match && match[1]) {
        coverLink = `https://drive.google.com/thumbnail?id=${match[1]}&sz=s800`;
        document.getElementById('coverUrl').value = coverLink;
        document.getElementById('previewImage').src = coverLink;
        // document.getElementById('imagePreview').style.display = 'block';
      }
    }
    
    if (!coverLink) {
      alert('Please provide a cover image for books');
      return;
    }
  }

  let finalLink = itemLink;
  
  if (itemType === 'video') {
    if (itemLink.includes('youtube.com') || itemLink.includes('youtu.be')) {
      finalLink = itemLink
        .replace('watch?v=', 'embed/')
        .replace('youtu.be/', 'youtube.com/embed/');
      finalLink = `<iframe width="100%" height="315" src="${finalLink}" frameborder="0" allowfullscreen></iframe>`;
    } else if (itemLink.includes('drive.google.com')) {
      const match = itemLink.match(/\/d\/(.*?)\//) || itemLink.match(/id=(.*?)(&|$)/);
      if (match && match[1]) {
        finalLink = `<iframe src="https://drive.google.com/file/d/${match[1]}/preview" width="640" height="480" allow="autoplay"></iframe>`;
      }
    }
  }

  const newItem = {
    cover: coverLink || getDefaultCover(itemType),
    link: finalLink,
    title: itemTitle,
    type: itemType,
    addedAt: new Date().toISOString()
  };

  const success = await libraryDB.add(newItem);
  if (success) {
    // Clear form
    document.getElementById('coverUrl').value = '';
    document.getElementById('itemLink').value = '';
    document.getElementById('itemTitle').value = '';
    document.getElementById('imagePreview').style.display = 'none';
    
    await loadItems();
    alert('Item added successfully!');
  } else {
    alert('Failed to add item. Please try again.');
  }
}

// Delete library item
async function deleteItem(index) {
  if (confirm('Are you sure you want to delete this item?')) {
    const success = await libraryDB.delete(index);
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
  toggleCoverInput();
  await loadItems();
});