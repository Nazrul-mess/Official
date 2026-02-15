// Toggle search popup    
function toggleSearch() {
    const popup = document.getElementById('searchPopup');
    if (popup.style.display === 'block') {
      popup.style.display = 'none';
    } else {
      popup.style.display = 'block';
      document.getElementById('searchInput').focus();
    }
  }

  // Search functionality
  document.getElementById('searchInput').addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase();
    const cards = document.querySelectorAll('.card');
    
    cards.forEach(card => {
      const title = card.querySelector('p').textContent.toLowerCase();
      if (title.includes(searchTerm)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });

  // Close search when clicking outside
  document.addEventListener('click', function(event) {
    const popup = document.getElementById('searchPopup');
    const searchIcon = document.querySelector('.search-icon');
    
    if (popup.style.display === 'block' && 
        !popup.contains(event.target) && 
        event.target !== searchIcon) {
      popup.style.display = 'none';
    }
  });