import MovieAPI from './api.js';
import Storage from './storage.js';

// DOM Elements
const elements = {
  searchInput: document.getElementById('searchInput'),
  searchBtn: document.getElementById('searchBtn'),
  searchSection: document.getElementById('searchSection'),
  favoritesBtn: document.getElementById('favoritesBtn'),
  favCount: document.getElementById('favCount'),
  profileInput: document.getElementById('profileInput'),
  profilePic: document.getElementById('profilePic'),
  usernameInput: document.getElementById('usernameInput'),
  usernameDisplay: document.getElementById('usernameDisplay'),
  
  favoritesHeader: document.getElementById('favoritesHeader'),
  favSubtitle: document.getElementById('favSubtitle'),
  loadingState: document.getElementById('loadingState'),
  errorState: document.getElementById('errorState'),
  errorMessage: document.getElementById('errorMessage'),
  emptyState: document.getElementById('emptyState'),
  emptyTitle: document.getElementById('emptyTitle'),
  moviesGrid: document.getElementById('moviesGrid'),
  
  modal: document.getElementById('modal'),
  closeModal: document.getElementById('closeModal'),
  modalPoster: document.getElementById('modalPoster'),
  modalTitle: document.getElementById('modalTitle'),
  modalMeta: document.getElementById('modalMeta'),
  modalPlot: document.getElementById('modalPlot'),
  modalDetails: document.getElementById('modalDetails'),
  modalFavBtn: document.getElementById('modalFavBtn')
};

// App State
let state = {
  movies: [],
  favorites: Storage.getFavorites(),
  selectedMovie: null,
  showingFavorites: false,
  username: Storage.getUsername()
};

// Initialize App
const init = () => {
  // Load profile picture
  const profileImg = Storage.getProfile();
  if (profileImg) {
    elements.profilePic.innerHTML = `<img src="${profileImg}" alt="Profile">`;
  }
  
  // Load username
  const savedUsername = Storage.getUsername();
  if (savedUsername) {
    elements.usernameInput.classList.add('hidden');
    elements.usernameDisplay.textContent = savedUsername;
    elements.usernameDisplay.classList.remove('hidden');
  }
  
  // Update favorites count
  updateFavoritesCount();
  
  // Event Listeners
  elements.searchBtn.addEventListener('click', handleSearch);
  elements.searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });
  
  elements.favoritesBtn.addEventListener('click', toggleFavorites);
  elements.profileInput.addEventListener('change', handleProfileUpload);
  
  // Username input handlers
  elements.usernameInput.addEventListener('blur', handleUsernameSet);
  elements.usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleUsernameSet();
    }
  });
  
  // Double click to edit username
  elements.usernameDisplay.addEventListener('dblclick', handleUsernameEdit);
  
  elements.closeModal.addEventListener('click', closeModal);
  elements.modal.querySelector('.modal-overlay').addEventListener('click', closeModal);
  
  console.log('App initialized');
};

// Handle Username Set
const handleUsernameSet = () => {
  const username = elements.usernameInput.value.trim();
  
  if (username) {
    state = { ...state, username };
    Storage.setUsername(username);
    elements.usernameInput.classList.add('hidden');
    elements.usernameDisplay.textContent = username;
    elements.usernameDisplay.classList.remove('hidden');
  }
};

// Handle Username Edit
const handleUsernameEdit = () => {
  elements.usernameDisplay.classList.add('hidden');
  elements.usernameInput.value = state.username;
  elements.usernameInput.classList.remove('hidden');
  elements.usernameInput.focus();
};

// Search Movies 
const handleSearch = async () => {
  const query = elements.searchInput.value.trim();
  
  if (!query) {
    showError('Please enter a movie name');
    return;
  }
  showLoading();
  
  try {
    const results = await MovieAPI.searchMovies(query);
    
    if (results.length === 0) {
      showError(`No movies found for "${query}". Try another search term like "Inception" or "Batman".`);
    } else {
      state = { ...state, movies: [...results], showingFavorites: false };
      
      elements.favoritesBtn.classList.remove('active');
      elements.searchSection.classList.remove('hidden');
      elements.favoritesHeader.classList.add('hidden');
      
      renderMovies();
    }
  } catch (error) {
    showError('Error searching movies. Please try again.');
    console.error('Search error:', error);
  }
};

// Favorites View
const toggleFavorites = () => {
  state = { ...state, showingFavorites: !state.showingFavorites };
  
  if (state.showingFavorites) {
    elements.favoritesBtn.classList.add('active');
    elements.searchSection.classList.add('hidden');
    elements.favoritesHeader.classList.remove('hidden');
    elements.favSubtitle.textContent = `${state.favorites.length} ${state.favorites.length === 1 ? 'movie' : 'movies'} saved`;
  } else {
    elements.favoritesBtn.classList.remove('active');
    elements.searchSection.classList.remove('hidden');
    elements.favoritesHeader.classList.add('hidden');
  }
  
  renderMovies();
};

// Profile Upload
const handleProfileUpload = (e) => {
  const file = e.target.files[0];
  
  if (file) {
    const reader = new FileReader();
    
    reader.onloadend = () => {
      const imageData = reader.result;
      Storage.setProfile(imageData);
      elements.profilePic.innerHTML = `<img src="${imageData}" alt="Profile">`;
    };
    
    reader.readAsDataURL(file);
  }
};

// Toggle Favorite 
const toggleFavorite = (movie, event) => {
  if (event) {
    event.stopPropagation();
  }
  
  if (Storage.isFavorite(movie.imdbID)) {
    const updated = Storage.removeFavorite(movie.imdbID);
    state = { ...state, favorites: [...updated] };
  } else {
    const updated = Storage.addFavorite(movie);
    state = { ...state, favorites: [...updated] };
  }
  
  updateFavoritesCount();
  
  if (state.showingFavorites) {
    renderMovies();
  } else {
    updateFavoriteButtons();
  }
  if (state.selectedMovie) {
    updateModalFavoriteButton();
  }
};

// Delete Favorite
const deleteFavorite = (imdbID, event) => {
  if (event) {
    event.stopPropagation();
  }
  
  const updated = Storage.removeFavorite(imdbID);
  state = { ...state, favorites: [...updated] };
  
  updateFavoritesCount();
  
  // rerender when deleting
  if (state.showingFavorites) {
    elements.favSubtitle.textContent = `${state.favorites.length} ${state.favorites.length === 1 ? 'movie' : 'movies'} saved`;
    renderMovies();
  }
  
  // Modal button if modal is open
  if (state.selectedMovie && state.selectedMovie.imdbID === imdbID) {
    updateModalFavoriteButton();
  }
};

// Favorites Count
const updateFavoritesCount = () => {
  elements.favCount.textContent = state.favorites.length;
};

// Favorite Buttons
const updateFavoriteButtons = () => {
  const buttons = document.querySelectorAll('.favorite-btn');
  buttons.forEach(btn => {
    const imdbID = btn.dataset.imdbid;
    if (Storage.isFavorite(imdbID)) {
      btn.classList.add('active');
      btn.innerHTML = '<i class="fa-solid fa-heart"></i><span>Saved</span>';
    } else {
      btn.classList.remove('active');
      btn.innerHTML = '<i class="fa-regular fa-heart"></i><span>Save</span>';
    }
  });
};

// Render Movies
const renderMovies = () => {
  const moviesToShow = state.showingFavorites ? state.favorites : state.movies;
  
  hideAll();
  
  if (moviesToShow.length === 0) {
    elements.emptyState.classList.remove('hidden');
    elements.emptyTitle.textContent = state.showingFavorites 
      ? 'No favorites yet. Start adding movies!' 
      : 'Search for movies to get started';
    return;
  }
  
  elements.moviesGrid.classList.remove('hidden');
  elements.moviesGrid.innerHTML = '';
  
  moviesToShow.forEach(movie => {
    const card = createMovieCard(movie);
    elements.moviesGrid.appendChild(card);
  });
};

// Create Movie Card 
const createMovieCard = (movie) => {
  const card = document.createElement('div');
  card.className = 'movie-card';
  
  const isFav = Storage.isFavorite(movie.imdbID);
  const isShowingFavoritesView = state.showingFavorites;
  
  card.innerHTML = `
    <div class="movie-poster">
      ${movie.Poster && movie.Poster !== 'N/A' 
        ? `<img src="${movie.Poster}" alt="${movie.Title}">`
        : `<div class="poster-placeholder">
            <i class="fa-solid fa-film"></i>
          </div>`
      }
    </div>
    <div class="movie-info">
      <h3 class="movie-title">${movie.Title}</h3>
      <p class="movie-year">${movie.Year}</p>
      ${!isShowingFavoritesView ? `
        <button class="favorite-btn ${isFav ? 'active' : ''}" data-imdbid="${movie.imdbID}">
          <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>
          <span>${isFav ? 'Saved' : 'Save'}</span>
        </button>
      ` : `
        <button class="delete-btn" data-imdbid="${movie.imdbID}">
          <i class="fa-solid fa-trash"></i>
          <span>Delete</span>
        </button>
      `}
    </div>
  `;
  
  // Event listeners
  card.querySelector('.movie-poster').addEventListener('click', () => openModal(movie));
  card.querySelector('.movie-title').addEventListener('click', () => openModal(movie));
  
  if (!isShowingFavoritesView) {
    const favBtn = card.querySelector('.favorite-btn');
    if (favBtn) {
      favBtn.addEventListener('click', (e) => toggleFavorite(movie, e));
    }
  } else {
    const deleteBtn = card.querySelector('.delete-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => deleteFavorite(movie.imdbID, e));
    }
  }
  
  return card;
};

// Open Modal 
const openModal = async (movie) => {
  elements.modal.classList.remove('hidden');

  const details = await MovieAPI.getMovieDetails(movie.imdbID);
  
  if (!details) {
    closeModal();
    showError('Could not load movie details');
    return;
  }
  
  state = { ...state, selectedMovie: details };
  
  // Modal content
  if (details.Poster && details.Poster !== 'N/A') {
    elements.modalPoster.src = details.Poster;
    elements.modalPoster.style.display = 'block';
  } else {
    elements.modalPoster.style.display = 'none';
  }
  
  elements.modalTitle.textContent = details.Title;
  
  elements.modalMeta.innerHTML = `
    <span>${details.Year}</span>
    <span>•</span>
    <span>${details.Runtime}</span>
    <span>•</span>
    <span>${details.Rated}</span>
  `;
  
  elements.modalPlot.textContent = details.Plot || 'No plot available.';
  
  let detailsHTML = '';
  
  if (details.Genre) {
    detailsHTML += `
      <div class="detail-row">
        <span class="detail-label">Genre:</span>
        <span class="detail-value">${details.Genre}</span>
      </div>
    `;
  }
  
  if (details.Director) {
    detailsHTML += `
      <div class="detail-row">
        <span class="detail-label">Director:</span>
        <span class="detail-value">${details.Director}</span>
      </div>
    `;
  }
  
  if (details.Actors) {
    detailsHTML += `
      <div class="detail-row">
        <span class="detail-label">Cast:</span>
        <span class="detail-value">${details.Actors}</span>
      </div>
    `;
  }
  
  if (details.imdbRating && details.imdbRating !== 'N/A') {
    detailsHTML += `
      <div class="detail-row">
        <span class="detail-label">IMDb Rating:</span>
        <span class="detail-value rating">⭐ ${details.imdbRating}/10</span>
      </div>
    `;
  }
  
  elements.modalDetails.innerHTML = detailsHTML;
  
  updateModalFavoriteButton();
  
  elements.modalFavBtn.onclick = () => toggleFavorite(details);
};
const updateModalFavoriteButton = () => {
  if (!state.selectedMovie) return;
  
  const isFav = Storage.isFavorite(state.selectedMovie.imdbID);
  
  if (isFav) {
    elements.modalFavBtn.classList.add('active');
    elements.modalFavBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
  } else {
    elements.modalFavBtn.classList.remove('active');
    elements.modalFavBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
  }
};

// Close Modal
const closeModal = () => {
  elements.modal.classList.add('hidden');
  state = { ...state, selectedMovie: null };
};

// Show Loading
const showLoading = () => {
  hideAll();
  elements.loadingState.classList.remove('hidden');
};

// Show Error
const showError = (message) => {
  hideAll();
  elements.errorMessage.textContent = message;
  elements.errorState.classList.remove('hidden');
};

// Hide All States
const hideAll = () => {
  elements.loadingState.classList.add('hidden');
  elements.errorState.classList.add('hidden');
  elements.emptyState.classList.add('hidden');
  elements.moviesGrid.classList.add('hidden');
};

document.addEventListener('DOMContentLoaded', init);