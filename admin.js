function loadImages() {
    const images = JSON.parse(localStorage.getItem('images')) || [];
    const imageList = document.getElementById('imageList');
    imageList.innerHTML = '';
    images.forEach((link, index) => {
        const imageItem = document.createElement('div');
        imageItem.className = 'image-item';

        const img = document.createElement('img');
        img.src = link;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '✖';
        deleteBtn.onclick = function() {
            confirmDelete(index);
        };

        imageItem.appendChild(img);
        imageItem.appendChild(deleteBtn);
        imageList.appendChild(imageItem);
    });
}


function addImage() {
let url = document.getElementById('imageUrl').value.trim();
if (url) {
// Auto-convert if it's a Google Drive sharing link
if (url.includes("drive.google.com")) {
    const fileIdMatch = url.match(/\/d\/(.*?)\//);
    if (fileIdMatch && fileIdMatch[1]) {
        const fileId = fileIdMatch[1];
        url = `https://drive.google.com/thumbnail?id=${fileId}&sz=s800`;
    } else {
        alert("Invalid Google Drive link. Please check the format.");
        return;
    }
}
let images = JSON.parse(localStorage.getItem('images')) || [];
images.push(url);
localStorage.setItem('images', JSON.stringify(images));
loadImages();
document.getElementById('imageUrl').value = '';
}
}

function confirmDelete(index) {
    if (confirm("Are you sure you want to delete this image?")) {
        deleteImage(index);
    }
}

function deleteImage(index) {
    let images = JSON.parse(localStorage.getItem('images')) || [];
    images.splice(index, 1);
    localStorage.setItem('images', JSON.stringify(images));
    loadImages();
}

window.onload = loadImages;

