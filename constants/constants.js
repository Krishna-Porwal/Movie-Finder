// Keep secrets out of source control. For development, you can put your TMDB API key here.
// In production, prefer using environment variables or secure storage.
export const apiKey = process.env.EXPO_PUBLIC_TMDB_API_KEY || '<PUT_YOUR_TMDB_API_KEY_HERE>';
// OMDb API key (from user). Override with EXPO_PUBLIC_OMDB_API_KEY if set.
export const omdbApiKey = process.env.EXPO_PUBLIC_OMDB_API_KEY || '2ecddb8b';
