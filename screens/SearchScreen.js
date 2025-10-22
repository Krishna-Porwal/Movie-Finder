import { View, Text, Dimensions, TextInput, TouchableOpacity, ScrollView, TouchableWithoutFeedback, Image } from 'react-native'
import React, { useCallback, useRef, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { XMarkIcon } from 'react-native-heroicons/outline'
import { useNavigation } from '@react-navigation/native'
import Loading from '../components/loding'
import { fallbackMoviePoster } from '../api/moviesdb'
import { omdbSearch } from '../api/omdb'

let { width, height } = Dimensions.get('window')

// lightweight debounce to avoid lodash
const useDebounce = (fn, delay) => {
    const timeoutRef = useRef();
    return useCallback((...args) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => fn(...args), delay);
    }, [fn, delay]);
};

export default function SearchScreen() {
    const navigation = useNavigation();
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const movieName = "Ant-Man and the Wasp: Quantumania"

    const handleSearch = async (value) => {
        if (value && value.length > 2) {
            setLoading(true)
            const data = await omdbSearch(value)
            setResults(data?.Search || [])
            setLoading(false)
        } else {
            setLoading(false)
            setResults([])
        }
    }
// now everytime our api not be called , api will be called after the delay of 400 ms
    const handleTextDebounce = useDebounce(handleSearch, 400)

    return (
        <SafeAreaView className="bg-neutral-800 flex-1">
            <View className="mx-4 mb-3 flex-row justify-between items-center border border-neutral-500 rounded-full" >
                <TextInput
                    onChangeText={handleTextDebounce}
                    placeholder="Search Movie"
                    placeholderTextColor={'lightgray'}
                    className="pb-1 pl-6 flex-1 text-base font-semibold text-white tracking-wider"
                />
                <TouchableOpacity
                    onPress={() => navigation.navigate('Home')}
                    className="rounded-full p-3 m-1 bg-neutral-500"
                >
                    <XMarkIcon size="25" color="white" />

                </TouchableOpacity>

            </View>

            {/* results */}
            {
                loading ? <Loading /> : (
                    results.length > 0 ? (

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 15 }}
                            className="space-y-3"
                        >
                            <Text className="text-white font-semibold ml-1">Results ({results.length})</Text>
                            <View className="flex-row justify-between flex-wrap">
                                {
                                    results.map((item, index) => {
                                        return (
                                            <TouchableWithoutFeedback
                                                key={index}
                                                onPress={() => navigation.push('Movie', item)}>
                                                <View className="space-y-2 mb-4">
                                                    <Image
                                                        source={{ uri: (item?.Poster && item.Poster !== 'N/A') ? item.Poster : fallbackMoviePoster }}
                                                        // source={require('../assets/images/moviePoster2.png')}
                                                        className="rounded-3xl"
                                                        style={{ width: width * 0.44, height: height * 0.3 }}
                                                    />
                                                    <Text className="text-gray-300 ml-1">
                                                        {
                                                            (item?.Title || item?.title || '').length > 22 ? (item?.Title || item?.title || '').slice(0, 22) + '...' : (item?.Title || item?.title || '')
                                                        }
                                                    </Text>
                                                </View>
                                            </TouchableWithoutFeedback>
                                        )
                                    })
                                }

                            </View>


                        </ScrollView>


                    ) : (
                        <View className="flex-col justify-center items-center">
                            <Image
                                source={require('../assets/images/movieTime.png')}
                                className="h-96 w-96"
                            />
                            <Text className="text-neutral-400 text-xl">Explore the world of cinema!</Text>
                        </View>
                    )

                )
            }


        </SafeAreaView>
    )
}