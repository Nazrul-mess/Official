
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

class HomeImageManager {
    static async getAll() {
        try {
            const response = await axios.get(API_URL, {
                headers: { "X-Access-Key": ACCESS_KEY }
            });
            return response.data.record.homeImages || [];
        } catch (error) {
            console.error("Error fetching home images:", error);
            return [];
        }
    }
}

let currentImageIndex = 0;
let imagesArray = [];

async function loadHomeImages() {
    try {
        const homeImages = await HomeImageManager.getAll();
        const imagesSection = document.getElementById('homeImages');
        imagesSection.innerHTML = '';

        if (homeImages.length === 0) {
            // Default images if none are configured
            imagesArray = [
                'https://drive.google.com/thumbnail?id=1Kn5vNdkpJJfcM1jQILbeRIpZSdMbNcKj',
                'https://drive.google.com/thumbnail?id=133Ez9HQZ3mM-MMq8UJQtgJ4z3MupKJi-'
            ];
        } else {
            imagesArray = homeImages.map(image => image.url);
        }

        // Create image elements
        imagesArray.forEach((src, index) => {
            const img = document.createElement('img');
            img.src = src;
            img.alt = `Nazrul Mess Image ${index + 1}`;
            img.loading = 'lazy';
            if (index === 0) img.classList.add('active');
            imagesSection.appendChild(img);
        });

        // Start slideshow if we have images
        if (imagesArray.length > 1) {
            setInterval(showNextImage, 8000);
        }
    } catch (error) {
        console.error("Error loading home images:", error);
    }
}

function showNextImage() {
    const images = document.querySelectorAll('#homeImages img');
    if (images.length === 0) return;

    images[currentImageIndex].classList.remove('active');
    currentImageIndex = (currentImageIndex + 1) % images.length;
    images[currentImageIndex].classList.add('active');
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadHomeImages();
});
