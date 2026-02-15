
const BIN_ID = "6813623e8960c979a59107ea";
const ACCESS_KEY = "$2a$10$bFQoj3R6EVGnY5HVwe.GeufVJbZxAQoMnnvemJ//NqjR1OGSd6wcC";
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;
const HEADERS = {
  "X-Access-Key": ACCESS_KEY,
  "Content-Type": "application/json",
  "X-Bin-Versioning": "false"
};

document.addEventListener('DOMContentLoaded', loadLibrary);

async function loadLibrary() {
    try {
        const response = await axios.get(API_URL, {
            headers: { "X-Access-Key": ACCESS_KEY }
        });
        const items = response.data.record.library || [];
        const library = document.querySelector('.library');
        library.innerHTML = '';

        if (items.length === 0) {
            library.innerHTML = '<p class="no-items">No items in library yet.</p>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            
            // Process Google Drive URLs for thumbnails
            let thumbnailUrl = item.cover;
            if (item.cover.includes('drive.google.com')) {
                const fileIdMatch = item.cover.match(/id=([^&]+)/) || item.cover.match(/\/d\/([^\/]+)/);
                if (fileIdMatch && fileIdMatch[1]) {
                    thumbnailUrl = `https://drive.google.com/thumbnail?id=${fileIdMatch[1]}&sz=s800`;
                }
            }

            if (item.type === 'book') {
                card.innerHTML = `
                    <img src="${thumbnailUrl}" alt="${item.title}" loading="lazy" onerror="this.src='https://i.ibb.co/0jQ58PY/book-placeholder.png'">
                    <p>${item.title}</p>
                `;
                card.addEventListener('click', () => viewBook(item));
            } else if (item.type === 'video') {
                card.classList.add('video-card');
                card.innerHTML = `
                    <img src="${thumbnailUrl}" alt="${item.title}" loading="lazy" onerror="this.src='https://i.ibb.co/6n0hLqV/video-placeholder.png'">
                    <div class="play-icon">▶</div>
                    <p>${item.title}</p>
                `;
                card.addEventListener('click', (e) => {
                    e.stopPropagation();
                    playVideo(item.link);
                });
            }
            
            library.appendChild(card);
        });
    } catch (error) {
        console.error("Error loading library:", error);
        document.querySelector('.library').innerHTML = `
            <p class="error">Failed to load library. Please try again later.</p>
        `;
    }
}

function viewBook(item) {
    try {
        const bookViewer = document.getElementById('bookViewer');
        const backButton = document.getElementById('backButton');
        const library = document.querySelector('.library');
        
        // Process Google Drive URL for viewing
        let bookUrl = item.link;
        if (item.link.includes('drive.google.com')) {
            const fileIdMatch = item.link.match(/\/d\/([^\/]+)/) || item.link.match(/id=([^&]+)/);
            if (fileIdMatch && fileIdMatch[1]) {
                bookUrl = `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
            }
        }
        
        bookViewer.src = bookUrl;
        bookViewer.style.display = 'block';
        library.style.display = 'none';
        backButton.style.display = 'inline-block';
    } catch (error) {
        console.error("Error viewing book:", error);
        alert("Failed to open the book. Please check the link.");
    }
}

function playVideo(videoLink) {
    const videoContainer = document.getElementById('videoIframeContainer');
    const backButton = document.getElementById('backButton');
    const library = document.querySelector('.library');
    
    library.style.display = 'none';
    videoContainer.style.display = 'block';
    backButton.style.display = 'inline-block';
    videoContainer.innerHTML = '';
    
    if (typeof videoLink === 'string' && videoLink.includes('<iframe')) {
        videoContainer.innerHTML = videoLink;
        return;
    }
    
    // Handle YouTube links
    if (videoLink.includes('youtube.com') || videoLink.includes('youtu.be')) {
        let videoId = '';
        if (videoLink.includes('v=')) {
            videoId = videoLink.split('v=')[1].split('&')[0];
        } else if (videoLink.includes('youtu.be/')) {
            videoId = videoLink.split('youtu.be/')[1].split('?')[0];
        }
        if (videoId) {
            videoContainer.innerHTML = `
                <iframe width="100%" height="500" src="https://www.youtube.com/embed/${videoId}" 
                frameborder="0" allowfullscreen></iframe>
            `;
            return;
        }
    }
    // Handle Google Drive links
    else if (videoLink.includes('drive.google.com')) {
        const match = videoLink.match(/\/d\/(.*?)\//) || videoLink.match(/id=([^&]+)/);
        if (match && match[1]) {
            videoContainer.innerHTML = `
                <iframe width="100%" height="500" src="https://drive.google.com/file/d/${match[1]}/preview" 
                frameborder="0" allowfullscreen></iframe>
            `;
            return;
        }
    }
    // Fallback - open in new window
    window.open(videoLink, '_blank');
    backToLibrary();
}

function backToLibrary() {
    document.querySelector('.library').style.display = 'grid';
    document.getElementById('bookViewer').style.display = 'none';
    document.getElementById('videoIframeContainer').style.display = 'none';
    document.getElementById('videoIframeContainer').innerHTML = '';
    document.getElementById('backButton').style.display = 'none';
}

