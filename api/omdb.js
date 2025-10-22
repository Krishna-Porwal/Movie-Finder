import axios from 'axios';
import { omdbApiKey } from '../constants/constants';

const base = 'https://www.omdbapi.com/';

// Search movies by title
export const omdbSearch = async (query, page = 1) => {
  if (!query) return { Search: [], totalResults: 0, Response: 'False' };
  try {
  const { data } = await axios.get(base, { params: { s: query, apikey: omdbApiKey, page }, timeout: 10000 });
    return data;
  } catch (e) {
  console.log('OMDb search failed:', e?.message || e);
    return { Search: [], totalResults: 0, Response: 'False' };
  }
};

// Search by title seed and specific year 
export const omdbSearchYear = async (query, year, page = 1) => {
  if (!query) return { Search: [], totalResults: 0, Response: 'False' };
  try {
  const { data } = await axios.get(base, { params: { s: query, y: year, type: 'movie', apikey: omdbApiKey, page }, timeout: 10000 });
    return data;
  } catch (e) {
    console.log('OMDb search (year) failed:', e?.message || e);
    return { Search: [], totalResults: 0, Response: 'False' };
  }
};

// Get movie details by IMDb ID
export const omdbDetails = async (imdbID) => {
  if (!imdbID) return {};
  try {
  const { data } = await axios.get(base, { params: { i: imdbID, apikey: omdbApiKey, plot: 'full' }, timeout: 10000 });
    return data;
  } catch (e) {
  console.log('OMDb details failed:', e?.message || e);
    return {};
  }
};

// Find related movies by searching top keywords from title
export const omdbRelated = async (title) => {
  if (!title) return { Search: [] };
  const keywords = String(title).split(/\s+/).slice(0, 2).join(' ');
  try {
    const { data } = await axios.get(base, { params: { s: keywords, apikey: omdbApiKey, type: 'movie' }, timeout: 10000 });
    return data;
  } catch (e) {
    console.log('OMDb related failed:', e?.message || e);
    return { Search: [] };
  }
};
