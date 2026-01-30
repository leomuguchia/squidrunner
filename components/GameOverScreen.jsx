// components/GameOverScreen.js
import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Dimensions,
  Animated 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const GameOverScreen = ({ gameData, highScore, gameOverReason, onRestart }) => {
  const isNewHighScore = gameData.score > highScore;
  
  // Get game over message based on reason
  const getGameOverMessage = () => {
    switch(gameOverReason) {
      case 'red_light_violation':
      case 'immediate_red_violation':
        return 'CAUGHT RUNNING ON RED LIGHT!';
      case 'slide_on_red':
        return 'STOP EARLIER - YOU SLID ON RED!';
      case 'grace_period_violation':
        return 'STOPPED TOO LATE AFTER GREEN ENDED!';
      case 'red_flash_violation':
        return 'TRICKED BY RED FLASH!';
      case 'green_idle_timeout':
        return 'NOT MOVING DURING GREEN LIGHT!';
      case 'progress_pressure':
        return 'FALLEN BEHIND PROGRESS REQUIREMENT!';
      default:
        return 'GAME OVER!';
    }
  };

  // Get subtitle/advice based on reason
  const getGameOverSubtitle = () => {
    switch(gameOverReason) {
      case 'red_light_violation':
      case 'immediate_red_violation':
        return 'Release immediately when signal turns red.';
      case 'slide_on_red':
        return 'Stop earlier to avoid sliding momentum.';
      case 'grace_period_violation':
        return 'Release before the green light ends.';
      case 'red_flash_violation':
        return 'Stay alert for deceptive signals.';
      case 'green_idle_timeout':
        return 'Keep moving during green lights.';
      case 'progress_pressure':
        return 'Pass gates faster to keep up.';
      default:
        return 'Press and hold on GREEN, release on RED.';
    }
  };

  // Get icon based on reason
  const getGameOverIcon = () => {
    switch(gameOverReason) {
      case 'red_light_violation':
      case 'immediate_red_violation':
      case 'slide_on_red':
      case 'grace_period_violation':
        return 'close-circle';
      case 'red_flash_violation':
        return 'flash';
      case 'green_idle_timeout':
        return 'timer';
      case 'progress_pressure':
        return 'trending-down';
      default:
        return 'game-controller';
    }
  };

  // Get color based on reason
  const getGameOverColor = () => {
    switch(gameOverReason) {
      case 'red_light_violation':
      case 'immediate_red_violation':
      case 'slide_on_red':
      case 'grace_period_violation':
        return '#FF5252'; // Red
      case 'red_flash_violation':
        return '#FF9800'; // Orange
      case 'green_idle_timeout':
        return '#2196F3'; // Blue
      case 'progress_pressure':
        return '#9C27B0'; // Purple
      default:
        return '#4CAF50'; // Green
    }
  };

  const iconName = getGameOverIcon();
  const iconColor = getGameOverColor();
  const message = getGameOverMessage();
  const subtitle = getGameOverSubtitle();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(26, 26, 26, 0.95)', 'rgba(40, 40, 40, 0.95)']}
        style={styles.background}
      >
        {/* Game Over Header */}
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: `${iconColor}20` }]}>
            <Ionicons name={iconName} size={40} color={iconColor} />
          </View>
          <Text style={styles.title}>GAME OVER</Text>
          <Text style={[styles.message, { color: iconColor }]}>{message}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        {/* Performance Stats */}
        <View style={styles.statsContainer}>
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
            style={styles.statsCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{gameData.score.toLocaleString()}</Text>
                <Text style={styles.statLabel}>SCORE</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{gameData.gatesPassed}</Text>
                <Text style={styles.statLabel}>GATES</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{gameData.distanceMeters || 0}m</Text>
                <Text style={styles.statLabel}>DISTANCE</Text>
              </View>
            </View>
            
            <View style={styles.statsRow}>
              <View style={styles.smallStat}>
                <Ionicons name="speedometer" size={14} color="#888" />
                <Text style={styles.smallStatText}>Level {gameData.internalDifficulty || 1}</Text>
              </View>
              
              <View style={styles.smallStat}>
                <Ionicons name="time" size={14} color="#888" />
                <Text style={styles.smallStatText}>
                  {Math.floor((gameData.totalPlayTime || 0) / 1000)}s
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* High Score Alert */}
        {isNewHighScore && (
          <View style={styles.highScoreContainer}>
            <LinearGradient
              colors={['#FFD700', '#FFC107']}
              style={styles.highScoreGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="trophy" size={20} color="#000" />
              <Text style={styles.highScoreText}>NEW HIGH SCORE!</Text>
              <Text style={styles.highScoreValue}>{gameData.score.toLocaleString()}</Text>
            </LinearGradient>
          </View>
        )}

        {/* Previous High Score */}
        {!isNewHighScore && highScore > 0 && (
          <View style={styles.previousScore}>
            <Text style={styles.previousScoreText}>
              High Score: {highScore.toLocaleString()}
            </Text>
          </View>
        )}

        {/* Restart Button */}
        <TouchableOpacity 
          style={styles.restartButton} 
          onPress={onRestart}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#4CAF50', '#45a049']}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.buttonContent}>
              <Ionicons name="play" size={20} color="white" />
              <Text style={styles.restartText}>PLAY AGAIN</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Tips Section */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>QUICK TIPS</Text>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
            <Text style={styles.tipText}>Stop before green ends to avoid slide</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
            <Text style={styles.tipText}>Keep moving during green lights</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
            <Text style={styles.tipText}>Watch for deceptive red flashes</Text>
          </View>
        </View>

      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  background: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    marginBottom: 10,
  },
  message: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    maxWidth: '80%',
    lineHeight: 20,
  },
  statsContainer: {
    width: '100%',
    marginVertical: 20,
  },
  statsCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  smallStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
  },
  smallStatText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
  },
  highScoreContainer: {
    width: '90%',
    marginBottom: 15,
  },
  highScoreGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    gap: 10,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  highScoreText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  highScoreValue: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 'auto',
  },
  previousScore: {
    marginBottom: 15,
  },
  previousScoreText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  restartButton: {
    width: '80%',
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 30,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  restartText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tipsContainer: {
    width: '90%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tipsTitle: {
    color: '#888',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
    textAlign: 'center',
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  tipText: {
    color: '#fff',
    fontSize: 13,
    marginLeft: 10,
    flex: 1,
  },
});

export default GameOverScreen;