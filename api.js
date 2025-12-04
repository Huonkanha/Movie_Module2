const MovieAPI = {
  API_KEY: 'b9a5e69d',
  BASE_URL: 'https://www.omdbapi.com/',
  
  searchMovies: async (query) => {
    try {
      const url = `${MovieAPI.BASE_URL}?apikey=${MovieAPI.API_KEY}&s=${encodeURIComponent(query)}`;
      console.log('Fetching from:', url);
      
      const response = await fetch(url);
      const data = await response.json();
      
      console.log('API Response:', data);
      
      if (data.Response === "False") {
        console.error('API Error:', data.Error);
        return [];
      }
      
      // Return array of movies
      return [...(data.Search || [])];
    } catch (error) {
      console.error('Fetch Error:', error);
      return [];
    }
  },
  
  // Getting movie details
  getMovieDetails: async (imdbID) => {
    try {
      const url = `${MovieAPI.BASE_URL}?apikey=${MovieAPI.API_KEY}&i=${imdbID}`;
      console.log('Fetching details from:', url);
      
      const response = await fetch(url);
      const data = await response.json();
      
      console.log('Movie Details:', data);
      
      if (data.Response === "False") {
        console.error('API Error:', data.Error);
        return null;
      }
      
      // Return movie details
      return { ...data };
    } catch (error) {
      console.error('Fetch Error:', error);
      return null;
    }
  }
};
export default MovieAPI;