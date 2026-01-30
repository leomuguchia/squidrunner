import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Dimensions 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';

// Player Component for home screen
const HomeScreenPlayer = () => {
  const [isMoving, setIsMoving] = useState(true);
  const [speed, setSpeed] = useState(3);
  const animationProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate player on home screen
    Animated.loop(
      Animated.sequence([
        Animated.timing(animationProgress, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(animationProgress, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Randomly vary speed for visual interest
    const speedInterval = setInterval(() => {
      setSpeed(2 + Math.random() * 3);
    }, 3000);

    return () => clearInterval(speedInterval);
  }, []);

  return (
    <View style={styles.playerContainer}>
      <LottieView
        source={require('../assets/runner.json')}
        autoPlay={true}
        loop={true}
        speed={speed}
        style={styles.lottieAnimation}
      />
    </View>
  );
};

const StartScreen = ({ highScore, maxGatesReached, totalGames, totalPlayTime, onStartGame }) => {
  // Format total play time
  const formatPlayTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a1a1a', '#2a2a2a', '#1a1a1a']}
        style={styles.background}
      >
        
        {/* Title Section */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>RED LIGHT</Text>
          <Text style={styles.title}>GREEN LIGHT</Text>
          <View style={styles.titleUnderline} />
        </View>

        {/* Animated Player */}
        <View style={styles.playerSection}>
          <HomeScreenPlayer />
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{highScore}</Text>
            <Text style={styles.statLabel}>HIGH SCORE</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{maxGatesReached}</Text>
            <Text style={styles.statLabel}>BEST GATES</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalGames}</Text>
            <Text style={styles.statLabel}>GAMES</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{formatPlayTime(totalPlayTime)}</Text>
            <Text style={styles.statLabel}>PLAY TIME</Text>
          </View>
        </View>

        {/* Start Button */}
        <TouchableOpacity 
          style={styles.startButton} 
          onPress={onStartGame}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#4CAF50', '#45a049']}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.buttonContent}>
              <View style={styles.playIcon}>
                <View style={styles.playTriangle} />
              </View>
              <Text style={styles.startButtonText}>START RUN</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Minimal Hint */}
        <Text style={styles.hintText}>
          Press and hold to run • Release to stop
        </Text>

      </LinearGradient>
    </View>
  );
};

const { width, height } = Dimensions.get('window');
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  background: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 82, 82, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  titleUnderline: {
    width: 100,
    height: 3,
    backgroundColor: '#4CAF50',
    marginTop: 8,
    borderRadius: 2,
  },
  playerSection: {
    width: '100%',
    height: height * 0.3,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  playerContainer: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottieAnimation: {
    width: '100%',
    height: '100%',
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  startButton: {
    width: width * 0.7,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 30,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
  playIcon: {
    width: 24,
    height: 24,
    backgroundColor: 'white',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderLeftColor: '#4CAF50',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    marginLeft: 3,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  hintText: {
    color: '#888',
    fontSize: 12,
    marginTop: 10,
    letterSpacing: 0.5,
  },
});

// Import Animated from react-native
import { Animated } from 'react-native';

export default StartScreen;