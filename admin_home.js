
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};


class HomeImageManager {
    // Get all images
    static async getAll() {
        try {
            const response = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            return response.data.record.homeImages || [];
        } catch (error) {
            console.error("Error fetching images:", error);
            return [];
        }
    }
  
    // Add new image
    static async add(url) {
        try {
            const currentData = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            
            // Process Google Drive links
            let processedUrl = url;
            if (url.includes("drive.google.com")) {
                const fileIdMatch = url.match(/\/d\/([^\/]+)/) || url.match(/id=([^&]+)/);
                if (fileIdMatch && fileIdMatch[1]) {
                    processedUrl = `https://drive.google.com/thumbnail?id=${fileIdMatch[1]}&sz=s800`;
                }
            }
  
            const newImage = {
                url: processedUrl,
                addedAt: new Date().toISOString()
            };
  
            const updatedImages = [...(currentData.data.record.homeImages || []), newImage];
            
            await axios.put(API_URL, 
                { ...currentData.data.record, homeImages: updatedImages },
                { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
            );
            
            return true;
        } catch (error) {
            console.error("Error adding image:", error);
            return false;
        }
    }
  
    // Delete image
    static async delete(index) {
        try {
            const currentData = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            
            const updatedImages = [...currentData.data.record.homeImages];
            updatedImages.splice(index, 1);
            
            await axios.put(API_URL, 
                { ...currentData.data.record, homeImages: updatedImages },
                { headers: { "X-Access-Key": ACCESS_KEY, "Content-Type": "application/json" } }
            );
            
            return true;
        } catch (error) {
            console.error("Error deleting image:", error);
            return false;
        }
    }
}
  
// Load and display images in admin interface
async function loadImages() {
    try {
        const images = await HomeImageManager.getAll();
        const imageList = document.getElementById('imageList');
        imageList.innerHTML = '';

        if (images.length === 0) {
            imageList.innerHTML = '<p class="no-images">No images found. Add some using the form above.</p>';
            return;
        }

        images.forEach((image, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${image.url}" alt="Home screen image ${index + 1}" loading="lazy">
                <button class="delete-btn" onclick="deleteImage(${index})">✕</button>
            `;
            imageList.appendChild(card);
        });
    } catch (error) {
        console.error("Error loading images:", error);
        alert("Failed to load images. Please refresh the page.");
    }
}
  
// Add new image
async function addImage() {
    const url = document.getElementById('imageUrl').value.trim();
    
    if (!url) {
        alert("Please enter an image URL!");
        return;
    }

    // Basic URL validation
    try {
        new URL(url);
    } catch (e) {
        alert("Please enter a valid URL!");
        return;
    }

    const success = await HomeImageManager.add(url);
    if (success) {
        document.getElementById('imageUrl').value = '';
        await loadImages();
        alert("Image added successfully!");
    } else {
        alert("Failed to add image. Please try again.");
    }
}
  
// Delete image
async function deleteImage(index) {
    if (confirm("Are you sure you want to delete this image?")) {
        const success = await HomeImageManager.delete(index);
        if (success) {
            await loadImages();
            alert("Image deleted successfully!");
        } else {
            alert("Failed to delete image. Please try again.");
        }
    }
}
  
// Initialize when page loads
document.addEventListener('DOMContentLoaded', async () => {
    await loadImages();
});
