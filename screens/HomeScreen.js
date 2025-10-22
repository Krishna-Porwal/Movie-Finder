import { View, Text, Platform, TouchableOpacity, ScrollView, RefreshControl, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bars3CenterLeftIcon, MagnifyingGlassIcon } from "react-native-heroicons/outline"
import { StatusBar } from "expo-status-bar";
import { styles } from "../theme/index"
import TrendingMovies from "../components/trendingMovies";
import { useEffect, useState, useRef } from "react";
import MovieList from "../components/movieList";
import { useNavigation } from '@react-navigation/native'
import Loading from "../components/loding";
import { fetchTrendingMovies, fetchUpcomingMovies, fetchTopRatedMovies, fetchNowPlayingMovies, isTmdbEnabled } from "../api/moviesdb";
import { omdbSearch, omdbSearchYear } from "../api/omdb";


const ios = Platform.OS == "ios"
const HomeScreen = () => {
    const [trending, setTrending] = useState([])
    const [upcoming, setUpcoming] = useState([])
    const [topRated, setTopRated] = useState([])
    const [nowPlaying, setNowPlaying] = useState([])
    const [loading, setLoading] = useState(true)
    const [menuOpen, setMenuOpen] = useState(false)
    const menuTimer = useRef(null)

    const navigation = useNavigation()

    // utility to shuffle arrays
    const shuffle = (arr=[])=>{
        if(!Array.isArray(arr)) return [];
        const a = arr.slice();
        for(let i=a.length-1;i>0;i--){
            const j = Math.floor(Math.random()*(i+1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

     const refreshHome = async()=>{
        setLoading(true)
        if (isTmdbEnabled) {
            await Promise.allSettled([
                getTrendingMovies(),
                getNowPlayingMovies(),
                 getTopRatedMovies(),
                getUpcomingMovies(),
                
            ])
        } else {
            const seeds = ['avengers','spider man','batman','mission impossible','harry potter','transformers','pirates','star wars','lord of the rings','jurassic'];
            const pick = () => seeds[Math.floor(Math.random()*seeds.length)];
            const page = 1 + Math.floor(Math.random()*3);
            const q1 = pick(), q2 = pick(), q3 = pick();
                const year = new Date().getFullYear();
                const nrSeeds = ['the','new','love','man','girl'];
                const s1 = nrSeeds[Math.floor(Math.random()*nrSeeds.length)];
                let s2 = nrSeeds[Math.floor(Math.random()*nrSeeds.length)];
                if (s2 === s1) s2 = 'a';
                const [t, npA, npB, npC, npD, u, tr] = await Promise.allSettled([
                    omdbSearch(q1, page),
                    omdbSearchYear(s1, year, 1),
                    omdbSearchYear(s1, year-1, 1),
                    omdbSearchYear(s2, year, 1),
                    omdbSearchYear(s2, year-1, 1),
                    omdbSearch(q2, page),
                    omdbSearch(q3, page),
                ]);
                const toMovies = r => (r?.value?.Search || []).filter(x => x?.Type === 'movie');
                const dedupe = arr => {
                    const seen = new Set();
                    const out = [];
                    for(const it of arr){
                        const key = it?.imdbID || it?.id || (it?.Title || it?.title);
                        if(key && !seen.has(key)){ seen.add(key); out.push(it); }
                    }
                    return out;
                }
                setTrending(shuffle(toMovies(t)).slice(0,10));
                let npCombined = dedupe([ ...toMovies(npA), ...toMovies(npB), ...toMovies(npC), ...toMovies(npD) ]);
                if (npCombined.length < 6) {
                    // last-resort fallback without strict year filter
                    const fallback = await omdbSearch('new movies', 1).catch(()=>({ Search: [] }));
                    npCombined = dedupe([ ...npCombined, ...((fallback?.Search)||[]) ]);
                }
                setNowPlaying(shuffle(npCombined).slice(0,10));
                setUpcoming(shuffle(toMovies(u)).slice(0,10));
                setTopRated(shuffle(toMovies(tr)).slice(0,10));
        }
        setLoading(false)
     }

     // making api calls once, with coordinated loading
     useEffect(()=>{
        let cancelled = false;
        (async ()=>{
            if (!cancelled) await refreshHome();
        })();
        return ()=>{ cancelled = true }
     },[])

     // auto-close the menu after inactivity and clear timer on unmount
    useEffect(()=>{
        if(menuOpen){
            if(menuTimer.current){ clearTimeout(menuTimer.current); }
          menuTimer.current = setTimeout(()=>{ setMenuOpen(false); }, 6000);
        } else {
            if(menuTimer.current){ clearTimeout(menuTimer.current); menuTimer.current = null; }
        }
        return ()=>{ if(menuTimer.current){ clearTimeout(menuTimer.current); menuTimer.current = null; } };
     }, [menuOpen])


    //  getting trending movies
    const getTrendingMovies=async()=>{
        const data = await fetchTrendingMovies()
        if(data && data.results) setTrending(shuffle(data.results).slice(0,10))
    }

    const getNowPlayingMovies=async()=>{
        const data = await fetchNowPlayingMovies()
        if(data && data.results) setNowPlaying(shuffle(data.results).slice(0,10))
    }

    //  getting top rated movies
    const getTopRatedMovies=async()=>{
        const data = await fetchTopRatedMovies()
        if(data && data.results) setTopRated(shuffle(data.results).slice(0,10))
    }

    //  getting upcoming movies
    const getUpcomingMovies=async()=>{
        const data = await fetchUpcomingMovies()
        if(data && data.results) setUpcoming(shuffle(data.results).slice(0,10))
    }

    
     
    return (
        <View className="flex-1 bg-neutral-800">
            {/* search bar and logo */}
            <SafeAreaView className={ios ? "-mb-2" : "mb-3"}>
                <StatusBar style="light" />
                <View className="flex-row justify-between items-center mx-4 relative">
                    <TouchableOpacity onPress={()=> setMenuOpen(v=>!v)} onLongPress={()=>{ setMenuOpen(false); refreshHome(); }} delayLongPress={300} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                        <Bars3CenterLeftIcon size={30} strokeWidth={2} color="white" />
                    </TouchableOpacity>

                    <Text className="text-white text-3xl font-bold" >
                        <Text style={styles.text}>M</Text>ovies
                    </Text>

                    <TouchableOpacity onPress={() => navigation.navigate("Search")}>
                        <MagnifyingGlassIcon size={30} strokeWidth={2} color="white" />
                    </TouchableOpacity>

                </View>
                {/* menu panel moved outside to shared overlay wrapper */}
            </SafeAreaView>

            {/* Overlay + Menu wrapper to ensure correct stacking and touch handling */}
            {menuOpen && (
                <View style={{ position:'absolute', top:0, left:0, right:0, bottom:0, zIndex: 1000 }} pointerEvents="box-none">
                    {/* backdrop */}
                    <Pressable onPress={()=> setMenuOpen(false)} style={{ position:'absolute', top:0, left:0, right:0, bottom:0 }} />
                    {/* menu panel */}
                    <View style={{ position: 'absolute', top: ios ? 58 : 56, left: 16, zIndex: 1001, elevation: 10 }} className="bg-neutral-700 rounded-xl p-3 w-44">
                        <TouchableOpacity className="py-2" onPress={()=>{ setMenuOpen(false); navigation.navigate('Search'); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Text className="text-white">Search</Text>
                        </TouchableOpacity>
                        <View className="h-[1px] bg-neutral-600" />
                        <TouchableOpacity className="py-2" onPress={()=>{ setMenuOpen(false); refreshHome(); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Text className="text-white">Refresh</Text>
                        </TouchableOpacity>
                        <View className="h-[1px] bg-neutral-600" />
                        <TouchableOpacity className="py-2" onPress={()=>{ setMenuOpen(false); navigation.navigate('WatchLater'); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Text className="text-white">Watch Later</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {
                loading ? <Loading /> : (
                    (nowPlaying.length>0 || trending.length>0 || upcoming.length>0 || topRated.length>0) ? (
                        <ScrollView
                            pointerEvents={menuOpen ? 'none' : 'auto'}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{ paddingBottom: 10 }}
                            refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshHome} tintColor="#fff" />}
                        >

                            {/* trending movies carousel */}
                {trending.length>0 && <TrendingMovies title="Trending Movies" trending={trending} />}

                            {/* new releases row (same size as other rows) */}
                            {nowPlaying.length>0 && <MovieList title="New Releases" data={nowPlaying} />}

                            {/* upcoming movies row */}
                            <MovieList title="Upcoming" data={upcoming} />

                            {/* Top rated movies row */}
                            <MovieList title="Top rated" data={topRated} />

                        </ScrollView>
                    ) : (
                        <View className="flex-1 items-center justify-center">
                            <Text className="text-neutral-300 mb-4">No data available. Check your internet and retry.</Text>
                            <TouchableOpacity onPress={()=>{ refreshHome(); }}
                              className="bg-neutral-600 px-4 py-2 rounded-full">
                                <Text className="text-white">Retry</Text>
                            </TouchableOpacity>
                        </View>
                    )
                )
            }


        </View>
    );
}

export default HomeScreen;