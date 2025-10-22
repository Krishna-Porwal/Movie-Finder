import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'watch_later_list_v1';

const safeParse = (s)=>{ try{ return JSON.parse(s||'[]')||[] }catch{ return [] } };

export const getWatchLater = async()=>{
  const raw = await AsyncStorage.getItem(KEY);
  return safeParse(raw);
}

export const addToWatchLater = async(item)=>{
  if(!item) return [];
  const list = await getWatchLater();
  const id = item.imdbID || item.id || item.Title || item.title;
  if(!id) return list;
  const exists = list.some(x => (x.imdbID||x.id||x.Title||x.title) === id);
  if(!exists){
    const newList = [item, ...list].slice(0,200);
    await AsyncStorage.setItem(KEY, JSON.stringify(newList));
    return newList;
  }
  return list;
}

export const removeFromWatchLater = async(item)=>{
  if(!item) return [];
  const list = await getWatchLater();
  const id = item.imdbID || item.id || item.Title || item.title;
  const newList = list.filter(x => (x.imdbID||x.id||x.Title||x.title) !== id);
  await AsyncStorage.setItem(KEY, JSON.stringify(newList));
  return newList;
}

export const isInWatchLater = async(item)=>{
  if(!item) return false;
  const list = await getWatchLater();
  const id = item.imdbID || item.id || item.Title || item.title;
  return list.some(x => (x.imdbID||x.id||x.Title||x.title) === id);
}
