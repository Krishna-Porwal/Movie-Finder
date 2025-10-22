import React, { useMemo, useState } from 'react';
import { View, Text, Dimensions, ScrollView, TouchableOpacity, TouchableWithoutFeedback, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import { styles } from '../theme';
import { image185, fallbackMoviePoster } from '../api/moviesdb';

let { width, height } = Dimensions.get('window');

export default function ListScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const title = params?.title || 'Movies';
  const [mode, setMode] = useState('default'); // default | shuffle | az
  const data = Array.isArray(params?.data) ? params.data : [];
  const shuffled = useMemo(()=>{
    if(mode==='shuffle'){
      const a = data.slice();
      for(let i=a.length-1;i>0;i--){
        const j = Math.floor(Math.random()*(i+1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    if(mode==='az'){
      return data.slice().sort((a,b)=>((a?.title||a?.Title||'').localeCompare(b?.title||b?.Title||'')));
    }
    return data;
  },[data, mode]);

  return (
    <View className="flex-1 bg-neutral-900">
      <SafeAreaView className="mx-4 mt-2 flex-row items-center">
        <TouchableOpacity style={styles.background} className="rounded-xl p-1 mr-3" onPress={() => navigation.goBack()}>
          <ChevronLeftIcon size={28} strokeWidth={2.5} color={'white'} />
        </TouchableOpacity>
        <Text className="text-white text-2xl font-semibold">{title}</Text>
      </SafeAreaView>

      <View className="flex-row items-center justify-end mx-4 mt-2 space-x-2">
        <TouchableOpacity onPress={()=> setMode('shuffle')} className="bg-neutral-700 px-3 py-2 rounded-full"><Text className="text-white">Shuffle</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setMode('az')} className="bg-neutral-700 px-3 py-2 rounded-full"><Text className="text-white">Sort A-Z</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setMode('default')} className="bg-neutral-700 px-3 py-2 rounded-full"><Text className="text-white">Reset</Text></TouchableOpacity>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20, paddingTop: 10 }}>
        <View className="flex-row justify-between flex-wrap">
          {shuffled.map((item, index) => (
            <TouchableWithoutFeedback key={index} onPress={() => navigation.push('Movie', item)}>
              <View className="space-y-2 mb-4">
                <Image
                  source={{ uri: image185(item?.poster_path) || (item?.Poster && item.Poster !== 'N/A' ? item.Poster : fallbackMoviePoster) }}
                  className="rounded-3xl"
                  style={{ width: width * 0.44, height: height * 0.3 }}
                />
                <Text className="text-gray-300 ml-1" numberOfLines={1}>
                  {(item?.title || item?.Title || '')}
                </Text>
              </View>
            </TouchableWithoutFeedback>
          ))}
        </View>
        {data.length === 0 && (
          <View className="items-center mt-10">
            <Text className="text-neutral-400">No items to display.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
