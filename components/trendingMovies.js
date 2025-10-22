import { View, Text, TouchableWithoutFeedback, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import Carousel from 'react-native-reanimated-carousel';
import { image342, fallbackMoviePoster } from '../api/moviesdb';
// responsive dimensions are derived via useWindowDimensions


export default function TrendingMovies( {trending, title = 'Trending Movies'} ) {
  const navigation = useNavigation();
  const handleClick = (item) => {
  navigation.navigate('Movie', item);
  }
  const { width: w } = useWindowDimensions();
  const posterAspect = 2/3; // width:height
  const { carouselWidth, itemWidth, itemHeight } = useMemo(()=>{
    const cw = Math.min(w * 0.92, 720);
    const fraction = w < 360 ? 0.86 : w < 480 ? 0.8 : w < 768 ? 0.74 : 0.62;
    const iw = cw * fraction;
    const ih = iw / posterAspect;
    return { carouselWidth: cw, itemWidth: iw, itemHeight: ih };
  }, [w]);
  return (
    <View className="mb-8">
  <Text className="text-white text-2xl mx-4 mb-5">{title}</Text>

<Carousel
  width={carouselWidth}
  height={itemHeight}
  data={trending}
  renderItem={({ item }) => <MovieCard item={item} itemWidth={itemWidth} itemHeight={itemHeight} handleClick={handleClick}/>}
  style={{ alignSelf: 'center' }}
  pagingEnabled={true}
  loop={false}
/>
    </View>
  );
}

const MovieCard = ({ item, itemWidth, itemHeight ,handleClick}) => {
  const poster = image342(item?.poster_path) || (item?.Poster && item.Poster !== 'N/A' ? item.Poster : null) || fallbackMoviePoster;
  const title = item?.title || item?.Title || '';
  return (
    <TouchableWithoutFeedback onPress={()=>handleClick(item)}>
      <View>
        <Image
          source={{ uri: poster }}
          style={{ width: itemWidth, height: itemHeight, borderRadius: 24 }}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
        {title ? (
          <View style={{ position: 'absolute', bottom: 12, left: 16, right: 16 }}>
            <Text className="text-white text-lg" numberOfLines={1}>{title}</Text>
          </View>
        ) : null}
      </View>
    </TouchableWithoutFeedback>
  );
}
// width={width * 0.8}
//        height={180}
  //      data={trending}
// ( <View className="bg-gray-800 rounded-lg p-4">
//            <Text className="text-white">{item}</Text>
//          </View>
//        )
//style={{ alignSelf: 'center' }}