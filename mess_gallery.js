
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};


document.addEventListener('DOMContentLoaded', loadGallery);

async function loadGallery() {
    try {
        const response = await axios.get(API_URL, {
            headers: { "X-Access-Key": ACCESS_KEY }
        });
        const items = response.data.record.gallery || [];
        
        const gallery = document.getElementById('galleryGrid');
        gallery.innerHTML = '';

        if (items.length === 0) {
            gallery.innerHTML = '<p class="no-items">No items in gallery yet.</p>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = `card ${item.type}-card`;
            
            // Process Google Drive URL for both cover and link
            const { thumbnailUrl, fullImageUrl } = processDriveUrl(item.link);
            
            if (item.type === 'image') {
                card.innerHTML = `
                    <img src="${thumbnailUrl}" alt="${item.title}" loading="lazy">
                    <div class="info">
                        <p>${item.title}</p>
                    </div>
                `;
                card.addEventListener('click', () => viewMedia(item, fullImageUrl));
            } else if (item.type === 'video') {
                card.innerHTML = `
                    <img src="${item.cover}" alt="${item.title}" loading="lazy">
                    <div class="play-icon">▶</div>
                    <div class="info">
                        <p>${item.title}</p>
                    </div>
                `;
                card.addEventListener('click', (e) => {
                    e.stopPropagation();
                    playVideo(item.link);
                });
            }
            
            gallery.appendChild(card);
        });
    } catch (error) {
        console.error("Error loading gallery:", error);
        alert("Failed to load gallery. Please try again.");
    }
}

function processDriveUrl(url) {
    if (!url.includes('drive.google.com')) {
        return {
            thumbnailUrl: url,
            fullImageUrl: url
        };
    }

    const fileIdMatch = url.match(/\/d\/([^\/]+)/) || url.match(/id=([^&]+)/);
    if (!fileIdMatch || !fileIdMatch[1]) {
        return {
            thumbnailUrl: url,
            fullImageUrl: url
        };
    }

    const fileId = fileIdMatch[1];
    return {
        thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=s800`,
        fullImageUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=s800`
    };
}

function viewMedia(item, imageUrl) {
    const viewerContainer = document.getElementById('viewerContainer');
    const mediaViewer = document.getElementById('mediaViewer');
    const gallery = document.getElementById('galleryGrid');
    
    gallery.style.display = 'none';
    viewerContainer.style.display = 'block';
    
    mediaViewer.innerHTML = `
        <img src="${imageUrl}" alt="${item.title}" style="max-width:100%; max-height:80vh;">
    `;
}

function playVideo(videoLink) {
    const viewerContainer = document.getElementById('viewerContainer');
    const mediaViewer = document.getElementById('mediaViewer');
    const gallery = document.getElementById('galleryGrid');
    
    gallery.style.display = 'none';
    viewerContainer.style.display = 'block';
    
    if (videoLink.includes('<iframe')) {
        mediaViewer.innerHTML = videoLink;
    } else {
        if (videoLink.includes('youtube.com') || videoLink.includes('youtu.be')) {
            let videoId = '';
            if (videoLink.includes('v=')) {
                videoId = videoLink.split('v=')[1].split('&')[0];
            } else if (videoLink.includes('youtu.be/')) {
                videoId = videoLink.split('youtu.be/')[1].split('?')[0];
            }
            if (videoId) {
                mediaViewer.innerHTML = `
                    <iframe width="100%" height="500" src="https://www.youtube.com/embed/${videoId}" 
                    frameborder="0" allowfullscreen></iframe>
                `;
                return;
            }
        }
        else if (videoLink.includes('drive.google.com')) {
            const match = videoLink.match(/\/d\/(.*?)\//) || videoLink.match(/id=([^&]+)/);
            if (match && match[1]) {
                mediaViewer.innerHTML = `
                    <iframe width="100%" height="500" src="https://drive.google.com/file/d/${match[1]}/preview" 
                    frameborder="0" allowfullscreen></iframe>
                `;
                return;
            }
        }
        window.open(videoLink, '_blank');
        backToGallery();
    }
}

function backToGallery() {
    document.getElementById('galleryGrid').style.display = 'grid';
    document.getElementById('viewerContainer').style.display = 'none';
    document.getElementById('mediaViewer').innerHTML = '';
}

document.addEventListener('DOMContentLoaded', () => {
    db.setupSyncListener(async () => {
        await loadGallery();
        console.log('Gallery page updated from sync');
    });
});