import React, { useCallback, useState } from 'react';
import { View, Text, Dimensions, ScrollView, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { styles } from '../theme';
import { Image } from 'expo-image';
import { getWatchLater, removeFromWatchLater } from '../utils/watchlist';
import { image185, fallbackMoviePoster } from '../api/moviesdb';

let { width, height } = Dimensions.get('window');

export default function WatchLaterScreen(){
  const navigation = useNavigation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{ const list = await getWatchLater(); setItems(Array.isArray(list)? list: []); }catch{ setItems([]); }
    setLoading(false);
  },[]);

  useFocusEffect(React.useCallback(()=>{ load(); },[load]));

  const handleRemove = async (item)=>{
    try{ const list = await removeFromWatchLater(item); setItems(list); }catch{}
  }

  return (
    <View className="flex-1 bg-neutral-900">
      <SafeAreaView className="mx-4 mt-2 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <TouchableOpacity style={styles.background} className="rounded-xl p-1 mr-3" onPress={() => navigation.goBack()}>
            <ChevronLeftIcon size={28} strokeWidth={2.5} color={'white'} />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-semibold">Watch Later</Text>
        </View>
        <TouchableOpacity disabled={items.length===0} onPress={()=> setItems([])} className="px-3 py-2 rounded-full" style={{ backgroundColor: items.length? '#404040' : '#262626' }}>
          <Text className="text-white">Clear (Local)</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20, paddingTop: 10 }}>
        <View className="flex-row justify-between flex-wrap">
          {items.map((item, index) => (
            <View key={(item?.imdbID||item?.id||index)} className="space-y-2 mb-4" style={{ width: width*0.46 }}>
              <TouchableWithoutFeedback onPress={() => navigation.push('Movie', item)}>
                <View>
                  <Image
                    source={{ uri: image185(item?.poster_path) || (item?.Poster && item.Poster !== 'N/A' ? item.Poster : fallbackMoviePoster) }}
                    style={{ width: width * 0.44, height: height * 0.3, borderRadius: 24 }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={150}
                  />
                </View>
              </TouchableWithoutFeedback>
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-300 mr-2" numberOfLines={1} style={{ maxWidth: width*0.32 }}>
                  {(item?.title || item?.Title || '')}
                </Text>
                <TouchableOpacity onPress={()=> handleRemove(item)} className="bg-neutral-700 px-2 py-1 rounded-full">
                  <Text className="text-white text-xs">Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
        {(!loading && items.length === 0) && (
          <View className="items-center mt-10">
            <Text className="text-neutral-400">No saved movies. Tap the heart on a movie to add here.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
