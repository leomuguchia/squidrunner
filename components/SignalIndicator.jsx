import React from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SignalIndicator = ({ 
  signal, 
  signalPattern, 
  soundSpeed, 
  gameData, 
  pulseAnim,
  isHorizontal = true 
}) => {
  const isGreen = signal === 'green';
  const timeRemaining = gameData?.timeUntilNextSignal || 0;
  const seconds = Math.max(0, timeRemaining / 1000);
  
  // Determine colors
  let signalColor = isGreen ? '#4CAF50' : '#FF5252';
  let icon = isGreen ? "walk-outline" : "hand-left-outline";
  let signalText = isGreen ? 'GO' : 'STOP';
  
  if (signalPattern === 'flash') {
    signalColor = '#FF9800';
    icon = "flash-outline";
    signalText = 'FLASH';
  }
  
  // Calculate progress percentage
  const totalCycleTime = (gameData?.greenTime || 3000) + (gameData?.redTime || 2000);
  const progressPercentage = Math.max(0, Math.min(100, (timeRemaining / totalCycleTime) * 100));
  
  // Format display
  const displaySeconds = seconds < 10 ? seconds.toFixed(1) : Math.floor(seconds);
  
  // Urgent warning
  const isUrgent = seconds < 2;
  const isWarning = seconds < 4;

  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          backgroundColor: signalColor,
          transform: [{ scale: pulseAnim }],
        }
      ]}
    >
      {/* Progress Bar at Top */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <Animated.View 
            style={[
              styles.progressBarFill,
              { 
                width: `${progressPercentage}%`,
              }
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round(progressPercentage)}%
        </Text>
      </View>
      
      <View style={styles.contentRow}>
        {/* Signal Info */}
        <View style={styles.signalInfo}>
          <Ionicons 
            name={icon} 
            size={20} 
            color="white" 
            style={styles.icon}
          />
          <Text style={styles.signalText}>
            {signalText}
          </Text>
        </View>
        
        {/* Timer */}
        <View style={[
          styles.timerContainer,
          isUrgent && styles.urgentTimer,
          isWarning && styles.warningTimer
        ]}>
          <Text style={[
            styles.timerText,
            isUrgent && styles.urgentTimerText
          ]}>
            {displaySeconds}s
          </Text>
        </View>
        
        {/* Sound speed */}
        <View style={styles.soundContainer}>
          <Ionicons name="volume-medium-outline" size={14} color="white" />
          <Text style={styles.soundText}>
            {soundSpeed?.toFixed(1) || '1.0'}x
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: SCREEN_WIDTH * 0.5, // 50% of screen width
    minWidth: 220,
    maxWidth: 320,
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  
  progressBarContainer: {
    marginBottom: 10,
    position: 'relative',
  },
  
  progressBarBackground: {
    width: '100%',
    height: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  progressBarFill: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  
  progressText: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    textAlign: 'center',
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 20, // Center vertically in progress bar
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  signalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  icon: {
    marginRight: 8,
  },
  
  signalText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  
  timerContainer: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginHorizontal: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    minWidth: 75,
    alignItems: 'center',
  },
  
  timerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  
  urgentTimer: {
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderColor: 'rgba(255,255,255,0.7)',
  },
  
  urgentTimerText: {
    fontWeight: '900',
    color: '#FFF',
  },
  
  warningTimer: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  
  soundContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  
  soundText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
});

export default SignalIndicator;