import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableWithoutFeedback,
  Animated,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';

import SignalIndicator from './SignalIndicator';
import Player from './Player';
import RoadLines from './RoadLines';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const GameArea = ({
  roadOffset,
  signal,
  signalPattern,
  isMoving,
  isSliding,
  speed,
  soundSpeed,
  progressStatus,
  gameData,
  onPressIn,
  onPressOut,
  shouldPlayGunshot,
  inGracePeriod,
}) => {
  // Player vertical position
  const [playerYAnim] = useState(new Animated.Value(SCREEN_HEIGHT * 0.7));
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const [pulseAnim] = useState(new Animated.Value(1)); 
  const [isPressing, setIsPressing] = useState(false);
  
  // NEW: Touch buffer refs
  const touchEndTimeoutRef = useRef(null);
  const touchStartTimeRef = useRef(0);
  const touchEndTimeRef = useRef(0);
  
  // Get distance from gameData
  const distanceTraveled = gameData?.distanceMeters || gameData?.displayDistance || 0;

  // Player bobbing animation when running
  useEffect(() => {
    if (isMoving && !isSliding) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(playerYAnim, {
            toValue: SCREEN_HEIGHT * 0.7 - 3,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(playerYAnim, {
            toValue: SCREEN_HEIGHT * 0.7,
            duration: 150,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      playerYAnim.stopAnimation();
      playerYAnim.setValue(SCREEN_HEIGHT * 0.7);
    }

    if (isSliding) {
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 5,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -5,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isMoving, isSliding]);

  // NEW: Touch buffer implementation
  const handleTouchStart = () => {
    const now = Date.now();
    touchStartTimeRef.current = now;
    
    // Clear any pending touch end timeout
    if (touchEndTimeoutRef.current) {
      clearTimeout(touchEndTimeoutRef.current);
      touchEndTimeoutRef.current = null;
    }
    
    setIsPressing(true);
    
    // Send touch start IMMEDIATELY to engine
    if (onPressIn) {
      onPressIn();
    }
    
    // Debug logging
    if (__DEV__) {
      console.log('Touch START', { 
        time: now,
        signal,
        inGracePeriod 
      });
    }
  };

  const handleTouchEnd = () => {
    const now = Date.now();
    touchEndTimeRef.current = now;
    
    setIsPressing(false);
    
    // Clear any existing timeout
    if (touchEndTimeoutRef.current) {
      clearTimeout(touchEndTimeoutRef.current);
    }
    
    // NEW: Buffer the touch end by 50ms to ensure engine gets it
    // This helps prevent race conditions between UI and engine
    touchEndTimeoutRef.current = setTimeout(() => {
      if (onPressOut) {
        onPressOut();
      }
      
      // Debug logging
      if (__DEV__) {
        console.log('Touch END (buffered)', { 
          time: Date.now(),
          signal,
          inGracePeriod,
          touchDuration: now - touchStartTimeRef.current
        });
      }
    }, 50); // 50ms buffer - helps sync with engine loop
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (touchEndTimeoutRef.current) {
        clearTimeout(touchEndTimeoutRef.current);
      }
    };
  }, []);

  // Gunshot debug
  useEffect(() => {
    if (shouldPlayGunshot) {
      console.log('GUNSHOT! Player eliminated!');
      
      // Clear any pending touch actions on elimination
      if (touchEndTimeoutRef.current) {
        clearTimeout(touchEndTimeoutRef.current);
        touchEndTimeoutRef.current = null;
      }
    }
  }, [shouldPlayGunshot]);

  return (
    <TouchableWithoutFeedback
      onPressIn={handleTouchStart}
      onPressOut={handleTouchEnd}
      delayPressIn={0}
      delayPressOut={0}
    >
      <View style={styles.container}>
        <View style={styles.road}>
          <RoadLines 
            offset={roadOffset} 
            isHorizontal={true} 
          />
          
          <Player
            xPosition={SCREEN_WIDTH * 0.3}
            yPosition={playerYAnim}
            shakeAnim={shakeAnim}
            isMoving={isMoving}
            isSliding={isSliding}
            speed={speed}
            isHorizontal={true}
          />
          
          {/* Signal indicator */}
          <View style={styles.signalContainer}>
            <SignalIndicator
              signal={signal}
              signalPattern={signalPattern}
              soundSpeed={soundSpeed}
              gameData={gameData}
              pulseAnim={pulseAnim}
              isHorizontal={true}
            />
          </View>
          
          {/* Debug indicator */}
          {__DEV__ && (
            <View style={styles.debugOverlay}>
              <View style={[
                styles.debugIndicator,
                { backgroundColor: isPressing ? '#4CAF50' : '#FF5252' }
              ]}>
                <Text style={styles.debugText}>
                  {isPressing ? 'TAP' : '---'}
                </Text>
              </View>
              
              <View style={[styles.debugIndicator, { 
                marginTop: 5, 
                backgroundColor: inGracePeriod ? '#FFC107' : '#2196F3' 
              }]}>
                <Text style={styles.debugText}>
                  GP: {inGracePeriod ? 'YES' : 'NO'}
                </Text>
              </View>
              
              <View style={[styles.debugIndicator, { 
                marginTop: 5, 
                backgroundColor: signal === 'red' ? '#FF5252' : '#4CAF50' 
              }]}>
                <Text style={styles.debugText}>
                  {signal === 'red' ? 'RED' : 'GRN'}
                </Text>
              </View>
              
              {/* NEW: Touch buffer indicator */}
              <View style={[styles.debugIndicator, { 
                marginTop: 5, 
                backgroundColor: touchEndTimeoutRef.current ? '#9C27B0' : '#607D8B' 
              }]}>
                <Text style={styles.debugText}>
                  BUF: {touchEndTimeoutRef.current ? 'YES' : 'NO'}
                </Text>
              </View>
            </View>
          )}
        </View>
        
        {/* Game HUD */}
        <View style={styles.hud}>
          <View style={styles.hudItem}>
            <Text style={styles.hudLabel}>SPEED</Text>
            <Text style={styles.hudValue}>{Math.round(speed * 10)}</Text>
          </View>
          
          <View style={styles.hudItem}>
            <Text style={styles.hudLabel}>DISTANCE</Text>
            <Text style={styles.hudValue}>{distanceTraveled}m</Text>
          </View>
          
          <View style={styles.hudItem}>
            <Text style={[
              styles.hudLabel,
              { 
                color: isSliding ? '#FF9800' : 
                       isMoving ? '#4CAF50' : 
                       '#888' 
              }
            ]}>
              {isSliding ? 'SLIDING' : 
               isMoving ? 'RUNNING' : 
               'READY'}
            </Text>
            
            {/* Removed grace period badge - players shouldn't see this */}
          </View>
        </View>
        
        {/* Gunshot debug indicator */}
        {__DEV__ && shouldPlayGunshot && (
          <View style={styles.gunshotIndicator}>
            <Text style={styles.gunshotText}>🔫 ELIMINATED!</Text>
          </View>
        )}
        
        {/* Help text for players (in production) */}
        {!__DEV__ && (
          <View style={styles.helpText}>
            <Text style={styles.helpTextContent}>
              Tap & hold to run. Release before RED light!
            </Text>
          </View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
  },
  road: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    position: 'relative',
    overflow: 'hidden',
  },
  signalContainer: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 50,
  },
  debugOverlay: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 50,
  },
  debugIndicator: {
    width: 65,
    height: 25,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.8,
  },
  debugText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },
  hud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderBottomWidth: 2,
    borderBottomColor: '#333',
  },
  hudItem: {
    alignItems: 'center',
    minWidth: 80,
  },
  hudLabel: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  hudValue: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  gunshotIndicator: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#F44336',
    elevation: 10,
  },
  gunshotText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  helpText: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  helpTextContent: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontStyle: 'italic',
  },
});

export default GameArea;