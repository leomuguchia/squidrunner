// Game.js
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Components
import GameHeader from './components/GameHeader';
import GameFooter from './components/GameFooter';
import GameArea from './components/GameArea';
import StartScreen from './components/StartScreen';
import GameOverScreen from './components/GameOverScreen';

// Engine
import { RedLightGreenLightEngine } from './components/engine';

// Constants
import { SCREEN_WIDTH, SCREEN_HEIGHT } from './constants/layouts';

export default function Game() {
  const gameEngine = useRef(new RedLightGreenLightEngine());
  
  // Use safe area insets for better control
  const insets = useSafeAreaInsets();
  
  // Game state
  const [gameState, setGameState] = useState('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gatesPassed, setGatesPassed] = useState(0);
  const [maxGatesReached, setMaxGatesReached] = useState(0);
  const [signal, setSignal] = useState('green');
  const [signalPattern, setSignalPattern] = useState('normal');
  const [isMoving, setIsMoving] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [internalDifficulty, setInternalDifficulty] = useState(1);
  const [gateStreak, setGateStreak] = useState(0);
  const [progressStatus, setProgressStatus] = useState(null);
  const [soundSpeed, setSoundSpeed] = useState(1.0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [gameData, setGameData] = useState({});
  const [gameOverReason, setGameOverReason] = useState(null);
  
  // Track touch state
  const [isTouching, setIsTouching] = useState(false);
  
  // Sound refs
  const greenSound = useRef(new Audio.Sound());
  const redSound = useRef(new Audio.Sound());
  const gunshotSound = useRef(new Audio.Sound());
  const lastSignalRef = useRef(null);
  
  // Animation refs
  const animationFrame = useRef(null);
  const lastUpdateTime = useRef(0);
  const [roadOffset, setRoadOffset] = useState(0);

  // Load game stats for home screen
  const [gameStats, setGameStats] = useState({
    totalGames: 0,
    totalPlayTime: 0,
  });

  useEffect(() => {
    loadGameStats();
    setupAudio();
    
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
      cleanupAudio();
    };
  }, []);

  const loadGameStats = async () => {
    try {
      const savedScore = await AsyncStorage.getItem('rlgl_highscore');
      const savedGates = await AsyncStorage.getItem('rlgl_maxgates');
      const savedGames = await AsyncStorage.getItem('rlgl_totalgames');
      const savedPlayTime = await AsyncStorage.getItem('rlgl_totalplaytime');
      
      if (savedScore) setHighScore(parseInt(savedScore));
      if (savedGates) setMaxGatesReached(parseInt(savedGates));
      
      setGameStats({
        totalGames: savedGames ? parseInt(savedGames) : 0,
        totalPlayTime: savedPlayTime ? parseInt(savedPlayTime) : 0,
      });
    } catch (e) {
      console.log('Storage load error:', e);
    }
  };

  const saveGameStats = async (score, gates, playTime) => {
    try {
      if (score > highScore) {
        await AsyncStorage.setItem('rlgl_highscore', score.toString());
        setHighScore(score);
      }
      if (gates > maxGatesReached) {
        await AsyncStorage.setItem('rlgl_maxgates', gates.toString());
        setMaxGatesReached(gates);
      }
      
      const totalGames = gameStats.totalGames + 1;
      await AsyncStorage.setItem('rlgl_totalgames', totalGames.toString());
      
      const totalPlayTime = gameStats.totalPlayTime + playTime;
      await AsyncStorage.setItem('rlgl_totalplaytime', totalPlayTime.toString());
      
      setGameStats({
        totalGames,
        totalPlayTime,
      });
      
    } catch (e) {
      console.log('Storage save error:', e);
    }
  };

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: false,
      });
      
      await Promise.all([
        greenSound.current.loadAsync(require('./assets/sounds/green-light.mp3')),
        redSound.current.loadAsync(require('./assets/sounds/red-light.mp3')),
        gunshotSound.current.loadAsync(require('./assets/sounds/shot.mp3')),
      ]);
    } catch (error) {
      console.log('Audio setup error:', error);
    }
  };

  const cleanupAudio = async () => {
    try {
      await Promise.all([
        greenSound.current.unloadAsync(),
        redSound.current.unloadAsync(),
        gunshotSound.current.unloadAsync(),
      ]);
    } catch (error) {
      console.log('Audio cleanup error:', error);
    }
  };

  const playSound = async (soundRef, rate = 1.0) => {
    try {
      await soundRef.current.stopAsync();
      await soundRef.current.setRateAsync(rate, true);
      await soundRef.current.playAsync();
    } catch (error) {
      console.log('Sound play error:', error);
    }
  };

  const stopSound = async (soundRef) => {
    try {
      await soundRef.current.stopAsync();
    } catch (error) {
      console.log('Sound stop error:', error);
    }
  };

  const handleSoundEvents = (state) => {
    const { signal, signalChanged, soundSpeed, shouldPlayGunshot } = state;
    
    if (shouldPlayGunshot) {
      playGunshotSound();
    }
    
    if (signalChanged) {
      if (signal === 'green') {
        playSound(greenSound, soundSpeed);
        lastSignalRef.current = 'green';
      } else {
        playSound(redSound, soundSpeed);
        lastSignalRef.current = 'red';
      }
    }
    
    if (signalPattern === 'flash' && lastSignalRef.current !== 'flash') {
      setTimeout(() => playSound(redSound, 1.5), 50);
      lastSignalRef.current = 'flash';
    }
  };

  const playGunshotSound = async () => {
    try {
      await Promise.all([
        stopSound(greenSound),
        stopSound(redSound),
      ]);
      
      await gunshotSound.current.stopAsync();
      await gunshotSound.current.setRateAsync(1.0, true);
      await gunshotSound.current.playAsync();
    } catch (error) {
      console.log('Gunshot play error:', error);
    }
  };

  const gameLoop = (timestamp) => {
    if (!lastUpdateTime.current) {
      lastUpdateTime.current = timestamp;
    }
    
    const deltaTime = (timestamp - lastUpdateTime.current) / 16;
    lastUpdateTime.current = timestamp;
    
    gameEngine.current.update(deltaTime);
    
    const state = gameEngine.current.getGameState();
    
    handleSoundEvents(state);
    
    setGameState(state.state);
    setSignal(state.signal);
    setSignalPattern(state.signalPattern);
    setScore(state.score);
    setGatesPassed(state.gatesPassed);
    setMaxGatesReached(state.maxGatesReached);
    setIsMoving(state.isMoving);
    setIsSliding(state.isSliding);
    setSpeed(state.speed);
    setInternalDifficulty(state.internalDifficulty);
    setGateStreak(state.gateStreak);
    setProgressStatus(state.progressStatus);
    setSoundSpeed(state.soundSpeed);
    setDistanceMeters(state.distanceMeters || 0);
    setGameData(state);
    
    setRoadOffset(-state.position % SCREEN_WIDTH);
    
    if (state.state === 'gameOver') {
      saveGameStats(state.score, state.maxGatesReached, state.totalPlayTime);
      setGameOverReason(state.gameOverReason);
      
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = null;
      
      setIsTouching(false);
      
      stopSound(greenSound);
      stopSound(redSound);
      lastSignalRef.current = null;
    } else if (state.state === 'running') {
      animationFrame.current = requestAnimationFrame(gameLoop);
    }
  };

  const startGame = async () => {
    setIsTouching(false);
    setGameOverReason(null);
    
    await Promise.all([
      stopSound(greenSound),
      stopSound(redSound),
    ]);
    
    gameEngine.current.startGame();
    lastUpdateTime.current = 0;
    animationFrame.current = requestAnimationFrame(gameLoop);
  };

  const handlePressIn = () => {
    setIsTouching(true);
    gameEngine.current.startMoving();
  };

  const handlePressOut = () => {
    setIsTouching(false);
    gameEngine.current.stopMoving();
  };

  // Calculate dynamic styles based on insets
  const getContainerStyle = () => {
    return [
      styles.container,
      {
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }
    ];
  };

  return (
    <View style={getContainerStyle()}>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="#1a1a1a"
        translucent={true}
        hidden={false}
      />
      
      {gameState === 'running' && (
        <GameHeader
          score={score}
          highScore={highScore}
          gatesPassed={gatesPassed}
          internalDifficulty={internalDifficulty}
          gateStreak={gateStreak}
          distanceMeters={distanceMeters}
        />
      )}
      
      <View style={[
        styles.gameArea,
        { marginTop: gameState === 'running' ? 0 : insets.top }
      ]}>
        {gameState === 'running' ? (
          <GameArea
            roadOffset={roadOffset}
            signal={signal}
            signalPattern={signalPattern}
            isMoving={isMoving}
            isSliding={isSliding}
            speed={speed}
            soundSpeed={soundSpeed}
            progressStatus={progressStatus}
            gameData={gameData}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            isTouching={isTouching}
          />
        ) : gameState === 'idle' ? (
          <StartScreen
            highScore={highScore}
            maxGatesReached={maxGatesReached}
            totalGames={gameStats.totalGames}
            totalPlayTime={gameStats.totalPlayTime}
            onStartGame={startGame}
          />
        ) : (
          <GameOverScreen
            gameData={gameData}
            highScore={highScore}
            gameOverReason={gameOverReason}
            onRestart={startGame}
          />
        )}
      </View>
      
      {gameState === 'running' && (
        <GameFooter
          signal={signal}
          soundSpeed={soundSpeed}
          isTouching={isTouching}
          timeUntilNextSignal={gameData.timeUntilNextSignal}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  gameArea: {
    flex: 1,
    overflow: 'hidden',
  },
});