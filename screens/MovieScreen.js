import { View, Text, ScrollView, TouchableOpacity, Dimensions, Platform, Share, Linking } from 'react-native'
import { Image } from 'expo-image'
import React, { useEffect, useState } from 'react'
import { useRoute, useNavigation } from '@react-navigation/native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ChevronLeftIcon } from 'react-native-heroicons/outline'
import { HeartIcon } from 'react-native-heroicons/solid'
import { styles, theme } from '../theme'
import { LinearGradient } from 'expo-linear-gradient'
import Cast from '../components/cast'
import MovieList from '../components/movieList'
import Loading from '../components/loding'
import { fallbackMoviePoster, fetchMovieCredits, fetchMovieDetails, fetchSimilarMovies, image500 } from '../api/moviesdb'
import { omdbDetails, omdbRelated } from '../api/omdb'
import { addToWatchLater, removeFromWatchLater, isInWatchLater } from '../utils/watchlist'

let { width, height } = Dimensions.get('window')
const ios = Platform.OS == "ios"
const topMargin = ios ? '' : " mt-4"

const movieName = "Ant-Man and the Wasp: Quantumania"

export default function MovieScreen() {
    const { params: item } = useRoute()
    const [isFavourite, setIsFavourite] = useState(false)
    const [cast, setCast] = useState([])
    const [loading, setLoading] = useState(false)
    const [similarMovies, setSimilarMovies] = useState([])
    const [movie, setMovie] = useState({})
    const navigation = useNavigation()
    useEffect(() => {
    setLoading(true);
        // Support both TMDB items (id) and OMDb items (imdbID)
        if (item?.imdbID) {
            getOmdbDetails(item.imdbID);
        } else if (item?.id) {
            getMovieDetails(item.id);
            getMovieCredits(item.id);
            getSimilarMovies(item.id);
        } else {
            setLoading(false);
        }
    // initialize favourite state from storage
    (async ()=>{ setIsFavourite(await isInWatchLater(item)); })();
    }, [item])

    const getMovieDetails = async id => {
        const data = await fetchMovieDetails(id)
        if (data) setMovie(data)
        setLoading(false)
    }

    const getOmdbDetails = async (imdbID) => {
        const data = await omdbDetails(imdbID);
        if (data && data.Response !== 'False') {
            // normalize minimal fields used by UI
            const normalized = {
                title: data.Title,
                posterUrl: (data.Poster && data.Poster !== 'N/A') ? data.Poster : fallbackMoviePoster,
                status: data.Released ? 'Released' : 'N/A',
                release_year: data.Year || (data.Released ? (new Date(data.Released).getFullYear()).toString() : 'N/A'),
                runtime: data.Runtime && data.Runtime.includes('min') ? parseInt(data.Runtime) : (parseInt(data.Runtime) || 'N/A'),
                genres: data.Genre ? data.Genre.split(',').map(s => ({ name: s.trim() })) : [],
                overview: data.Plot,
                actors: data.Actors,
                director: data.Director,
                languages: data.Language ? data.Language.split(',').map(s=>s.trim()) : [],
            };
            setMovie(normalized);
            // fetch related
            const rel = await omdbRelated(data.Title);
            setSimilarMovies((rel?.Search || []).filter(x=>x?.Type==='movie'));
        }
        setCast([]);
        setLoading(false);
    }

    const getMovieCredits = async id => {
        const data = await fetchMovieCredits(id)
        if (data && data.cast) setCast(data.cast)
        setLoading(false)
    }

    const getSimilarMovies = async id => {
        const data = await fetchSimilarMovies(id)
        if (data && data.results) setSimilarMovies(data.results)
        setLoading(false)
    }

    return (
        <ScrollView
            contentContainerStyle={{ paddingBottom: 20 }}
            className="flex-1 bg-neutral-900"
        >
            {/* back button and movie poster */}
            <View className="w-full">
                <SafeAreaView className={"absolute z-20 w-full flex-row  justify-between items-center px-4" + topMargin} >
                    <TouchableOpacity style={styles.background} className="rounded-xl p-1" onPress={() => navigation.goBack()}>
                        <ChevronLeftIcon size={28} strokeWidth={2.5} color={"white"} />

                    </TouchableOpacity>
                    <TouchableOpacity onPress={async () => {
                        try{
                            if (isFavourite) {
                                await removeFromWatchLater(item);
                                setIsFavourite(false);
                            } else {
                                await addToWatchLater(item);
                                setIsFavourite(true);
                            }
                        }catch{}
                    }}>
                        <HeartIcon size={35} color={isFavourite ? theme.background : "white"} />
                    </TouchableOpacity>

                </SafeAreaView>

                {
                    loading ? <Loading /> :
                        (
                            <View>
                                <Image
                                    source={{ uri: item?.imdbID ? (movie?.posterUrl || fallbackMoviePoster) : (image500(movie?.poster_path) || fallbackMoviePoster) }}
                                    style={{ width, height: height * 0.55 }}
                                    contentFit="cover"
                                    cachePolicy="memory-disk"
                                    transition={200}
                                />
                                <LinearGradient
                                    colors={['transparent', 'rgba(23, 23, 23, 0.8)', 'rgba(23, 23, 23, 1)']}
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    style={{ position: 'absolute', bottom: 0, width, height: height * 0.40 }}
                                />

                            </View>

                        )
                }


            </View>

            {/* movie details */}
            <View
                style={{ marginTop: -(height * 0.09) }} className="space-y-3">
                {/* title */}
                <Text className="text-white text-center text-3xl font-bold tracking-wider">
                    {
                        movie?.title
                    }

                </Text>
                {/* actions */}
                <View className="flex-row justify-center space-x-4 mt-2">
                    <TouchableOpacity onPress={async ()=>{
                        try{
                            await Share.share({ message: `Check this movie: ${movie?.title || ''}` });
                        }catch{}
                    }} className="bg-neutral-700 px-4 py-2 rounded-full">
                        <Text className="text-white">Share</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>{
                        const imdbID = item?.imdbID || movie?.imdb_id;
                        if(imdbID){ Linking.openURL(`https://www.imdb.com/title/${imdbID}/`); }
                    }} className="bg-neutral-700 px-4 py-2 rounded-full">
                        <Text className="text-white">Open in IMDb</Text>
                    </TouchableOpacity>
                </View>

                {/* status, release , runtime */}
                {
            (item?.imdbID ? movie?.status : movie?.id) ? (
                        <Text className="text-neutral-400 font-semibold text-base text-center">
                {item?.imdbID ? (movie?.status || 'N/A') : (movie?.status)} • {item?.imdbID ? (movie?.release_year || 'N/A') : (movie?.release_date?.split('-')[0] || 'N/A')} • {movie?.runtime} min
                        </Text>

                    ) : null
                }

                {/* genres  */}
                <View className="flex-row justify-center mx-4 space-x-2">
                    {
                        movie?.genres?.map((genre,index)=>{
                            let showDot = index+1 != movie.genres.length;
                            return (
                                <Text key={index} className="text-neutral-400 font-semibold text-base text-center">
                                    {genre?.name} {showDot? "•":null}
                                </Text>
                            )
                        })
                    }
                </View>

                {/* languages */}
                {
                    (()=>{
                        const langs = item?.imdbID
                          ? (movie?.languages || [])
                          : ((movie?.spoken_languages || []).map(l=>l?.english_name || l?.name).filter(Boolean));
                        if (!langs || langs.length===0) return null;
                        return (
                            <View className="mx-4 mt-1 items-center">
                                <Text className="text-neutral-400 font-semibold text-base">Languages: <Text className="text-neutral-300 font-normal">{langs.join(', ')}</Text></Text>
                            </View>
                        );
                    })()
                }

                {/* description */}
                <Text className="text-neutral-400 mx-4 tracking-wide">
                    {
                        movie?.overview
                    }
                </Text>

            </View>


            {/* cast member */}
            {
                !item?.imdbID ? (
                    cast && cast.length>0 && <Cast navigation={navigation} cast={cast} />
                ) : (
                    movie?.actors ? (
                        <View className="my-6 mx-4">
                            <Text className="text-white text-lg mb-2">Top Cast</Text>
                            <Text className="text-neutral-300">{movie.actors}</Text>
                            {movie.director ? <Text className="text-neutral-400 mt-1">Director: {movie.director}</Text> : null}
                        </View>
                    ) : null
                )
            }

            {/*similar movies  */}
            {similarMovies && similarMovies.length>0 && <MovieList title="Related Movies" hideSeeAll={true} data={similarMovies} />}

        </ScrollView>
    )
}