import { View, Text, TouchableOpacity, ScrollView, TouchableWithoutFeedback, Dimensions } from 'react-native'
import { Image } from 'expo-image'
import React from 'react'
import { styles } from '../theme'
import { useNavigation } from '@react-navigation/native'
import { fallbackMoviePoster, image185 } from '../api/moviesdb'

let { width, height } = Dimensions.get('window')

export default function MovieList({ title,hideSeeAll, data = [] }) {
    const movieName = "Ant-Man and the Wasp: Quantumania"
    const navigation = useNavigation()

    return (
        <View className="mb-8 space-y-4">
            <View className="mx-4 flex-row justify-between items-center">
                <Text className="text-white text-xl">{title}</Text>
                {
                    !hideSeeAll && (
                        <TouchableOpacity onPress={() => navigation.navigate('List', { title, data })}>
                            <Text style={styles.text} className="text-lg" >See All</Text>
                        </TouchableOpacity>
                    )
                }
                
            </View>

            {/* movie row */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 15 }}

            >
                {
                    (data || []).map((item, index) => (
                        <TouchableWithoutFeedback key={index} onPress={() => navigation.push("Movie", item)}>
                            <View className="space-y-4 mr-4">
                                <Image
                                    // source={require('../assets/images/moviePoster2.png')}
                                    source={{ uri: (image185(item?.poster_path) || (item?.Poster && item.Poster !== 'N/A' ? item.Poster : null) || fallbackMoviePoster) }}
                                    style={{ width: width*0.33, height: height*0.22, borderRadius: 24 }}
                                    contentFit="cover"
                                    cachePolicy="memory-disk"
                                    transition={150}
                                />
                                <Text className="text-neutral-300 ml-1">{
                                    ((item?.title || item?.Title) || '').length>14 ? (item?.title || item?.Title).slice(0,14)+'...' : (item?.title || item?.Title || '')
                                    
                                }
                                </Text>
                            </View>

                        </TouchableWithoutFeedback>
                    ))
                }
            </ScrollView>
        </View>
    )
}