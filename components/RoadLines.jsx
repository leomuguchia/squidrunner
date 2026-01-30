import React from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const RoadLines = ({ offset, isHorizontal = true }) => {
  if (!isHorizontal) {
    // Vertical version (original)
    return null;
  }

  // Horizontal road lines (for side-scrolling)
  return (
    <View style={styles.container}>
      {/* Road surface */}
      <View style={styles.roadSurface} />
      
      {/* Center lane markers - horizontal scrolling */}
      {[...Array(20)].map((_, i) => (
        <Animated.View
          key={i}
          style={[
            styles.laneMarker,
            {
              left: (i * 100) - (offset % 100),
              top: SCREEN_HEIGHT / 2 - 1,
            }
          ]}
        />
      ))}
      
      {/* Road edges */}
      <View style={styles.roadEdgeTop} />
      <View style={styles.roadEdgeBottom} />
      
      {/* Side markings */}
      {[...Array(15)].map((_, i) => (
        <React.Fragment key={`side-${i}`}>
          <Animated.View
            style={[
              styles.sideMarker,
              {
                left: (i * 80) - (offset % 80),
                top: SCREEN_HEIGHT * 0.3,
              }
            ]}
          />
          <Animated.View
            style={[
              styles.sideMarker,
              {
                left: (i * 80) - (offset % 80),
                top: SCREEN_HEIGHT * 0.7,
              }
            ]}
          />
        </React.Fragment>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a1a',
  },
  roadSurface: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.4,
    bottom: SCREEN_HEIGHT * 0.4,
    left: 0,
    right: 0,
    backgroundColor: '#2a2a2a',
  },
  laneMarker: {
    position: 'absolute',
    width: 40,
    height: 2,
    backgroundColor: '#FFD700',
    borderRadius: 1,
  },
  roadEdgeTop: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.4 - 2,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#FFF',
    opacity: 0.3,
  },
  roadEdgeBottom: {
    position: 'absolute',
    bottom: SCREEN_HEIGHT * 0.4 + 2,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#FFF',
    opacity: 0.3,
  },
  sideMarker: {
    position: 'absolute',
    width: 20,
    height: 1,
    backgroundColor: '#666',
    borderRadius: 0.5,
  },
});

export default RoadLines;