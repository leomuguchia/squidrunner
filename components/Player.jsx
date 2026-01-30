import React, { useEffect, useState } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';
import LottieView from 'lottie-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const Player = ({ 
  xPosition, 
  yPosition = SCREEN_HEIGHT * 0.7,
  shakeAnim, 
  isMoving, 
  isSliding, 
  speed,
  isHorizontal = true 
}) => {
  const [animationSpeed, setAnimationSpeed] = useState(1);
  
  // Control animation speed based on game state
  useEffect(() => {
    let speedMultiplier = 1;
    
    if (isSliding) {
      speedMultiplier = 1.5;
    } else if (isMoving) {
      speedMultiplier = Math.max(0.8, Math.min(2, speed / 3));
    } else {
      speedMultiplier = 0.3;
    }
    
    setAnimationSpeed(speedMultiplier);
  }, [isMoving, isSliding, speed]);

  return (
    <Animated.View 
      style={[
        styles.playerContainer, 
        {
          transform: [
            // Fixed X position (left side of screen)
            { translateX: xPosition },
            // Animated Y position (for bobbing)
            { translateY: yPosition },
            // Shake effect for sliding
            { translateY: shakeAnim },
          ],
        }
      ]}
    >
      {/* Runner animation - facing right by default */}
      <LottieView
        source={require('../assets/runner.json')}
        autoPlay={true}
        loop={true}
        speed={animationSpeed}
        style={[
          styles.lottieAnimation,
          !isMoving && !isSliding && { opacity: 0.7 },
          isSliding && styles.slidingEffect,
        ]}
        resizeMode="contain"
      />
      
      {/* Speed lines effect when running fast */}
      {isMoving && speed > 5 && (
        <View style={styles.speedLines}>
          {[...Array(3)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.speedLine,
                {
                  left: -15 - (i * 5),
                  height: 15 - (i * 3),
                  opacity: 0.6 - (i * 0.15),
                }
              ]}
            />
          ))}
        </View>
      )}
      
      {/* Sliding dust effect */}
      {isSliding && (
        <View style={styles.slideDust}>
          {[...Array(4)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.dustParticle,
                {
                  left: -20 + (i * 8),
                  bottom: 10,
                  opacity: 0.7 - (i * 0.15),
                }
              ]}
            />
          ))}
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  playerContainer: {
    position: 'absolute',
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  lottieAnimation: {
    width: '100%',
    height: '100%',
  },
  slidingEffect: {
    opacity: 0.9,
  },
  speedLines: {
    position: 'absolute',
    left: -25,
    flexDirection: 'row',
    alignItems: 'center',
  },
  speedLine: {
    width: 8,
    backgroundColor: '#FFD700',
    marginRight: 2,
    borderRadius: 1,
  },
  slideDust: {
    position: 'absolute',
    bottom: 0,
    left: -35,
    flexDirection: 'row',
  },
  dustParticle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
});

export default Player;