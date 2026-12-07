import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  GestureResponderEvent,
  Keyboard,
  PanResponder,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { darkStyles, styles } from '../constants/theme';

interface CommunicationPanelProps {
  inputText: string;
  setInputText: (text: string) => void;
  isSending: boolean;
  isDark: boolean;
  sendTextToGlove: () => void;
  disconnectDevice: () => void;
  sendDirectText: (text: string) => void | Promise<void>;
}

type Mode = 'text' | 'grid' | 'lookout';
type TrailPoint = { x: number; y: number };

const geminiApiKey = process.env.EXPO_PUBLIC_GEMINI_API || process.env.GEMINI_API;

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const gridColumns = 4;
const alphabetRows = [
  alphabet.slice(0, 4),
  alphabet.slice(4, 8),
  alphabet.slice(8, 12),
  alphabet.slice(12, 16),
  alphabet.slice(16, 20),
  alphabet.slice(20, 24),
  ['', 'Y', 'Z', ''],
];
const maxGridLetters = 20;
const maxTrailPoints = 10;
const minTrailPointDistance = 8;

const TABS: { key: Mode; label: string }[] = [
  { key: 'text', label: 'Text' },
  { key: 'grid', label: 'Grid' },
  { key: 'lookout', label: 'Lookout' },
];
const TAB_BAR_PADDING = 4;
const TAB_ANIMATION_DURATION = 320;
const TAB_ENTER_OPACITY_DURATION = 300;
const TAB_EXIT_OPACITY_DURATION = 220;
const TAB_EXIT_SLIDE_DURATION = 280;
const TAB_SLIDE_DISTANCE = 14;
const TAB_EASING = Easing.bezier(0.22, 1, 0.36, 1);

/** Wraps each tab view so switching modes cross-fades with a subtle directional glide. */
function TabPane({
  isActive,
  direction,
  children,
}: {
  isActive: boolean;
  direction: number;
  children: React.ReactNode;
}) {
  const opacity = useSharedValue(isActive ? 1 : 0);
  const translateX = useSharedValue(0);
  const wasActive = useRef(isActive);

  useEffect(() => {
    if (wasActive.current === isActive) {
      return;
    }
    wasActive.current = isActive;

    if (isActive) {
      translateX.value = direction * TAB_SLIDE_DISTANCE;
      opacity.value = withTiming(1, {
        duration: TAB_ENTER_OPACITY_DURATION,
        easing: TAB_EASING,
      });
      translateX.value = withTiming(0, {
        duration: TAB_ANIMATION_DURATION,
        easing: TAB_EASING,
      });
    } else {
      opacity.value = withTiming(0, {
        duration: TAB_EXIT_OPACITY_DURATION,
        easing: Easing.out(Easing.quad),
      });
      translateX.value = withTiming(-direction * TAB_SLIDE_DISTANCE, {
        duration: TAB_EXIT_SLIDE_DURATION,
        easing: TAB_EASING,
      });
    }
  }, [direction, isActive, opacity, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View
      pointerEvents={isActive ? 'auto' : 'none'}
      importantForAccessibility={isActive ? 'yes' : 'no-hide-descendants'}
      accessibilityElementsHidden={!isActive}
      style={[
        styles.tabPane,
        { zIndex: isActive ? 1 : 0 },
        animatedStyle,
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function CommunicationPanel({
  inputText,
  setInputText,
  isSending,
  isDark,
  sendTextToGlove,
  disconnectDevice,
  sendDirectText,
}: CommunicationPanelProps) {
  const [tabState, setTabState] = useState<{ mode: Mode; direction: number }>({
    mode: 'text',
    direction: 1,
  });
  const mode = tabState.mode;
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const [gridLayout, setGridLayout] = useState({ width: 0, height: 0 });
  const [trailPoints, setTrailPoints] = useState<TrailPoint[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [lookoutQuery, setLookoutQuery] = useState('');
  const [lookoutAnswer, setLookoutAnswer] = useState('');
  const [isSearchingLookout, setIsSearchingLookout] = useState(false);
  const lastSwipedLetter = useRef<string | null>(null);
  const swipedLetters = useRef<string[]>([]);
  const isSwipeTooLong = useRef(false);
  const isSendingRef = useRef(isSending);
  const activeTabIndex = TABS.findIndex((tab) => tab.key === mode);
  const tabWidth =
    tabBarWidth > TAB_BAR_PADDING * 2
      ? (tabBarWidth - TAB_BAR_PADDING * 2) / TABS.length
      : 0;
  const pillTranslateX = useSharedValue(0);
  const previousTabIndex = useRef(activeTabIndex);

  useEffect(() => {
    isSendingRef.current = isSending;
  }, [isSending]);

  useEffect(() => {
    if (tabWidth <= 0) {
      return;
    }

    const targetX = activeTabIndex * tabWidth;
    if (previousTabIndex.current === activeTabIndex) {
      // Snap on initial measurement or container resize without sliding.
      pillTranslateX.value = targetX;
      return;
    }

    previousTabIndex.current = activeTabIndex;
    pillTranslateX.value = withTiming(targetX, {
      duration: TAB_ANIMATION_DURATION,
      easing: TAB_EASING,
    });
  }, [activeTabIndex, pillTranslateX, tabWidth]);

  const pillAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillTranslateX.value }],
  }));

  const handleSelectMode = (nextMode: Mode) => {
    if (nextMode === mode) {
      return;
    }

    Keyboard.dismiss();

    const currentIndex = TABS.findIndex((tab) => tab.key === mode);
    const nextIndex = TABS.findIndex((tab) => tab.key === nextMode);
    setTabState({
      mode: nextMode,
      direction: nextIndex >= currentIndex ? 1 : -1,
    });
  };

  useEffect(() => {
    if (mode !== 'grid') {
      resetGridSwipe();
      setSelectedLetters([]);
    }
  }, [mode]);

  const selectedLetterSet = useMemo(() => new Set(selectedLetters), [selectedLetters]);

  const addTrailPoint = (point: TrailPoint) => {
    setTrailPoints((currentPoints) => {
      const previousPoint = currentPoints[currentPoints.length - 1];

      if (
        previousPoint &&
        Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y) < minTrailPointDistance
      ) {
        return currentPoints;
      }

      return [...currentPoints, point].slice(-maxTrailPoints);
    });
  };

  const trackLetterFromTouch = (event: GestureResponderEvent) => {
    if (!gridLayout.width || !gridLayout.height) {
      return;
    }

    const { locationX, locationY } = event.nativeEvent;
    addTrailPoint({ x: locationX, y: locationY });

    const column = Math.floor(locationX / (gridLayout.width / gridColumns));
    const row = Math.floor(locationY / (gridLayout.height / alphabetRows.length));
    const letter = alphabetRows[row]?.[column];

    if (!letter || letter === lastSwipedLetter.current) {
      return;
    }

    lastSwipedLetter.current = letter;

    if (swipedLetters.current.length >= maxGridLetters) {
      isSwipeTooLong.current = true;
      return;
    }

    swipedLetters.current.push(letter);
    setSelectedLetters([...swipedLetters.current]);
  };

  const resetGridSwipe = (clearSelection = true) => {
    lastSwipedLetter.current = null;
    swipedLetters.current = [];
    isSwipeTooLong.current = false;
    setTrailPoints([]);

    if (clearSelection) {
      setSelectedLetters([]);
    }
  };

  const finishGridSwipe = () => {
    const lettersToSend = swipedLetters.current.join('');
    const lettersToHighlight = [...swipedLetters.current];
    const shouldRejectSwipe = isSwipeTooLong.current;

    resetGridSwipe(false);

    if (shouldRejectSwipe) {
      setSelectedLetters([]);
      Alert.alert('Swipe too long', `Please swipe ${maxGridLetters} letters or fewer.`);
      return;
    }

    if (lettersToSend) {
      setSelectedLetters(lettersToHighlight);
      Promise.resolve(sendDirectText(lettersToSend)).finally(() => {
        setSelectedLetters([]);
      });
    } else {
      setSelectedLetters([]);
    }
  };

  const searchLookout = async () => {
    const query = lookoutQuery.trim();

    if (!query || isSearchingLookout) {
      return;
    }

    if (!geminiApiKey) {
      Alert.alert('Gemini key missing', 'Add EXPO_PUBLIC_GEMINI_API to your .env file.');
      return;
    }

    setIsSearchingLookout(true);
    setLookoutAnswer('');

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${geminiApiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Answer the question as short as possible. Use plain letters, numbers, and spaces. Avoid special characters such as colon, comma, period, dash, caret, brackets, quotes, and symbols unless absolutely necessary. If it asks for a number, return only the number and unit if needed. If it asks for a name, return only the name. No sentence, no explanation.\n\nQuestion: ${query}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0,
              maxOutputTokens: 24,
            },
          }),
        }
      );

      const data = await response.json();
      const answer = data?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text)
        .filter(Boolean)
        .join('')
        .trim();

      if (!response.ok) {
        throw new Error(data?.error?.message || 'Gemini request failed.');
      }

      setLookoutAnswer(answer || 'No answer');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not search right now.';
      Alert.alert('Lookout failed', message);
    } finally {
      setIsSearchingLookout(false);
    }
  };

  const sendLookoutAnswerToGlove = () => {
    const answer = lookoutAnswer.trim();

    if (!answer || isSending) {
      return;
    }

    sendDirectText(answer);
  };

  const gridPanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => mode === 'grid' && !isSendingRef.current,
    onMoveShouldSetPanResponder: () => mode === 'grid' && !isSendingRef.current,
    onPanResponderGrant: (event) => {
      resetGridSwipe();
      trackLetterFromTouch(event);
    },
    onPanResponderMove: trackLetterFromTouch,
    onPanResponderRelease: finishGridSwipe,
    onPanResponderTerminate: () => {
      resetGridSwipe();
    },
  });

  return (
    <Animated.View entering={FadeIn} style={styles.controlPanel}>
      <View style={styles.panelHeader}>
        <Text style={[styles.panelTitle, isDark && darkStyles.panelTitle]}>Communication</Text>
        <TouchableOpacity onPress={disconnectDevice}>
          <Text style={styles.disconnectText}>Disconnect</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.panelHeaderDivider, isDark && darkStyles.panelHeaderDivider]} />

      <View
        style={[styles.modeToggleContainer, isDark && darkStyles.modeToggleContainer]}
        onLayout={(event) => setTabBarWidth(event.nativeEvent.layout.width)}
      >
        {tabWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.modeTogglePill,
              isDark && darkStyles.modeToggleButtonActive,
              { width: tabWidth },
              pillAnimatedStyle,
            ]}
          />
        ) : null}
        {TABS.map((tab) => {
          const isSelected = mode === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.modeToggleButton,
                tabWidth === 0 && isSelected && styles.modeToggleButtonActive,
                tabWidth === 0 && isDark && isSelected && darkStyles.modeToggleButtonActive,
              ]}
              onPress={() => handleSelectMode(tab.key)}
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  isDark && darkStyles.modeToggleText,
                  isSelected && styles.modeToggleTextActive,
                  isDark && isSelected && darkStyles.modeToggleTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.tabViewport}>
        <TabPane isActive={mode === 'text'} direction={tabState.direction}>
          <View style={{ flex: 1 }}>
            <TextInput
              style={[styles.input, isDark && darkStyles.input]}
              placeholder="Enter text to convert..."
              value={inputText}
              onChangeText={setInputText}
              maxLength={20}
              placeholderTextColor={isDark ? '#888888' : '#BDBDBD'}
              editable={!isSending && mode === 'text'}
            />

            <TouchableOpacity
              style={[
                styles.sendButton,
                !inputText || isSending
                  ? isDark
                    ? darkStyles.disabledButton
                    : styles.disabledButton
                  : null,
              ]}
              onPress={sendTextToGlove}
              disabled={!inputText || isSending}
            >
              {isSending ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="send" size={18} color="white" style={{ marginRight: 8 }} />
                  <Text style={styles.buttonText}>Send to Glove</Text>
                </>
              )}
            </TouchableOpacity>

            <Text style={[styles.hint, isDark && darkStyles.hint]}>
              The glove will vibrate each letter in Braille pattern.
            </Text>
          </View>
        </TabPane>

        <TabPane isActive={mode === 'grid'} direction={tabState.direction}>
          <View style={{ flex: 1, paddingTop: 8 }}>
            <View
              style={[styles.gridTable, isDark && darkStyles.gridTable, isSending && { opacity: 0.5 }]}
              onLayout={(event) => setGridLayout(event.nativeEvent.layout)}
              {...gridPanResponder.panHandlers}
            >
              {alphabetRows.map((row, rowIndex) => (
                <View key={`row-${rowIndex}`} style={styles.gridRow}>
                  {row.map((letter, columnIndex) => (
                    <View
                      key={`${rowIndex}-${columnIndex}-${letter || 'empty'}`}
                      style={[
                        styles.gridCell,
                        isDark && darkStyles.gridCell,
                        letter && selectedLetterSet.has(letter) && styles.gridCellSelected,
                        letter && selectedLetterSet.has(letter) && isDark && darkStyles.gridCellSelected,
                      ]}
                      pointerEvents="none"
                    >
                      {letter ? (
                        <Text
                          style={[
                            styles.gridItemText,
                            isDark && darkStyles.gridItemText,
                            selectedLetterSet.has(letter) && styles.gridItemTextSelected,
                          ]}
                        >
                          {letter}
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              ))}
              <View pointerEvents="none" style={styles.gridTrailLayer}>
                {trailPoints.slice(1).map((point, index) => {
                  const previousPoint = trailPoints[index];
                  const segmentLength = Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y);
                  const segmentAngle = Math.atan2(point.y - previousPoint.y, point.x - previousPoint.x);
                  const segmentProgress = (index + 1) / Math.max(trailPoints.length - 1, 1);
                  const segmentThickness = 4 + segmentProgress * 5;

                  return (
                    <View
                      key={`${index}-${point.x}-${point.y}`}
                      style={[
                        styles.gridTrailSegment,
                        {
                          left: (point.x + previousPoint.x - segmentLength) / 2,
                          top: (point.y + previousPoint.y - segmentThickness) / 2,
                          width: segmentLength,
                          height: segmentThickness,
                          borderRadius: segmentThickness / 2,
                          opacity: 0.16 + segmentProgress * 0.56,
                          transform: [{ rotateZ: `${segmentAngle}rad` }],
                        },
                      ]}
                    />
                  );
                })}
                {trailPoints.length ? (
                  <View
                    style={[
                      styles.gridTrailDot,
                      {
                        left: trailPoints[trailPoints.length - 1].x - 8,
                        top: trailPoints[trailPoints.length - 1].y - 8,
                      },
                    ]}
                  />
                ) : null}
              </View>
            </View>
            <Text style={[styles.hint, isDark && darkStyles.hint, { marginTop: 14 }]}>
              Tap or swipe across letters to instantly send Braille patterns.
            </Text>
          </View>
        </TabPane>

        <TabPane isActive={mode === 'lookout'} direction={tabState.direction}>
          <View style={{ flex: 1, paddingTop: 8 }}>
            <View style={styles.lookoutSearchRow}>
              <TextInput
                style={[styles.lookoutInput, isDark && darkStyles.input]}
                placeholder="Ask anything..."
                value={lookoutQuery}
                onChangeText={setLookoutQuery}
                placeholderTextColor={isDark ? '#888888' : '#BDBDBD'}
                editable={!isSearchingLookout && mode === 'lookout'}
                returnKeyType="search"
                onSubmitEditing={searchLookout}
              />
              <TouchableOpacity
                style={[
                  styles.lookoutIconButton,
                  styles.lookoutSearchButton,
                  (!lookoutQuery.trim() || isSearchingLookout) && styles.lookoutSearchButtonDisabled,
                ]}
                onPress={searchLookout}
                disabled={!lookoutQuery.trim() || isSearchingLookout}
              >
                {isSearchingLookout ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Ionicons name="search" size={22} color="white" />
                )}
              </TouchableOpacity>
            </View>

            <View style={[styles.lookoutAnswerPanel, isDark && darkStyles.lookoutAnswerPanel]}>
              <Text
                adjustsFontSizeToFit
                numberOfLines={3}
                minimumFontScale={0.55}
                style={[styles.lookoutAnswerText, isDark && darkStyles.lookoutAnswerText]}
              >
                {lookoutAnswer || 'Answer'}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.sendButton,
                (!lookoutAnswer.trim() || isSending || isSearchingLookout)
                  ? isDark
                    ? darkStyles.disabledButton
                    : styles.disabledButton
                  : null,
                { marginTop: 16 },
              ]}
              onPress={sendLookoutAnswerToGlove}
              disabled={!lookoutAnswer.trim() || isSending || isSearchingLookout}
            >
              {isSending ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="send" size={18} color="white" style={{ marginRight: 8 }} />
                  <Text style={styles.buttonText}>Send to Glove</Text>
                </>
              )}
            </TouchableOpacity>

            <Text style={[styles.hint, isDark && darkStyles.hint, { marginTop: 14 }]}>
              Type a short question and send the answer to the glove.
            </Text>
          </View>
        </TabPane>
      </View>
    </Animated.View>
  );
}
