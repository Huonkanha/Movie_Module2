const STORAGE_KEY = 'movieApp_v1';

const Storage = {
  // Get all data from localStorage
  _getData: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : { 
        favorites: [], 
        profile: null, 
        username: '' 
      };
    } catch (error) {
      console.error('Storage read error:', error);
      return { 
        favorites: [], 
        profile: null, 
        username: '' 
      };
    }
  },

  // Save all data to localStorage
  _saveData: (data) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Storage write error:', error);
    }
  },

  // Favorites methods 
  getFavorites: () => {
    const data = Storage._getData();
    return [...data.favorites]; 
  },

  addFavorite: (movie) => {
    const data = Storage._getData();
    const exists = data.favorites.find(f => f.imdbID === movie.imdbID);
    
    if (!exists) {
      // Create new array with new item
      data.favorites = [...data.favorites, { ...movie, savedAt: Date.now() }];
      Storage._saveData(data);
    }
    
    return [...data.favorites];
  },

  removeFavorite: (imdbID) => {
    const data = Storage._getData();
    // Filter creates new array
    data.favorites = data.favorites.filter(f => f.imdbID !== imdbID);
    Storage._saveData(data);
    return [...data.favorites];
  },

  isFavorite: (imdbID) => {
    const data = Storage._getData();
    return data.favorites.some(f => f.imdbID === imdbID);
  },

  // Profile methods
  setProfile: (imageData) => {
    const data = Storage._getData();
    data.profile = imageData;
    Storage._saveData(data);
    return imageData;
  },

  getProfile: () => {
    const data = Storage._getData();
    return data.profile;
  },

  // Username methods
  setUsername: (username) => {
    const data = Storage._getData();
    data.username = username;
    Storage._saveData(data);
    return username;
  },

  getUsername: () => {
    const data = Storage._getData();
    return data.username || '';
  }
};

export default Storage;