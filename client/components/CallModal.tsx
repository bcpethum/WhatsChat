import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  Easing,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { styles } from '@/assets/styles/CallModal.styles';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
export type CallType = 'audio' | 'video';

type CallState = 'calling' | 'connected' | 'ended';

interface CallModalProps {
  visible: boolean;
  type: CallType;
  participantName: string;
  participantAvatar?: string;
  onClose: () => void;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────
export default function CallModal({
  visible,
  type,
  participantName,
  participantAvatar,
  onClose,
}: CallModalProps) {
  const [callState, setCallState] = useState<CallState>('calling');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  // Pulse animation for the calling state rings
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.7)).current;

  // ── Pulse loop while calling ────────────────────────────────
  useEffect(() => {
    if (!visible) return;

    // Reset state on each open
    setCallState('calling');
    setDuration(0);
    setIsMuted(false);
    setIsSpeakerOn(false);
    setIsCameraOff(false);

    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 0.3,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.7,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    loop.start();

    // Auto-connect after 3 seconds (mock)
    const connectTimer = setTimeout(() => {
      loop.stop();
      pulseAnim.setValue(1);
      pulseOpacity.setValue(1);
      setCallState('connected');
    }, 3000);

    return () => {
      loop.stop();
      clearTimeout(connectTimer);
    };
  }, [visible]);

  // ── Duration counter when connected ────────────────────────
  useEffect(() => {
    if (callState !== 'connected') return;

    const interval = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [callState]);

  // ── End call ────────────────────────────────────────────────
  const handleEndCall = () => {
    setCallState('ended');
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  // ── Background gradient colours ─────────────────────────────
  const bgColors: [string, string, string] =
    type === 'video'
      ? ['#0d1117', '#1a1f35', '#0d1117']
      : ['#1a1230', '#2d1f6e', '#1a1230'];

  // ── Avatar initials fallback ─────────────────────────────────
  const initial = participantName?.charAt(0).toUpperCase() ?? '?';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent
      onRequestClose={handleEndCall}
    >
      <View style={styles.overlay}>
        <LinearGradient colors={bgColors} style={styles.gradient}>
          {/* ── Video camera mock ─────────────────────────────── */}
          {type === 'video' && callState === 'connected' && (
            <>
              <LinearGradient
                colors={['#1b4332', '#2d6a4f', '#40916c']}
                style={[StyleSheet.absoluteFillObject]}
              />
              {/* Self-view pip */}
              <View style={styles.selfViewContainer}>
                <LinearGradient
                  colors={['#023e8a', '#0077b6']}
                  style={styles.selfViewGradient}
                >
                  <Ionicons name="person" size={28} color="rgba(255,255,255,0.4)" />
                  <Text style={styles.selfViewText}>You</Text>
                </LinearGradient>
              </View>
            </>
          )}

          {/* ── Top info ───────────────────────────────────────── */}
          <View style={styles.topSection}>
            <Text style={styles.callTypeLabel}>
              {type === 'video' ? '📹  Video Call' : '📞  Voice Call'}
            </Text>
            <Text style={styles.participantName}>{participantName}</Text>
            <Text style={styles.statusText}>
              {callState === 'calling'
                ? 'Calling…'
                : callState === 'connected'
                ? formatDuration(duration)
                : 'Call ended'}
            </Text>
          </View>

          {/* ── Avatar with animated rings ─────────────────────── */}
          <View style={styles.avatarSection}>
            <Animated.View
              style={[
                styles.ringOuter,
                {
                  transform: [{ scale: pulseAnim }],
                  opacity: callState === 'calling' ? pulseOpacity : 1,
                },
              ]}
            >
              <Animated.View style={styles.ringMiddle}>
                <View style={styles.avatarCircle}>
                  {participantAvatar ? (
                    <Image
                      source={{ uri: participantAvatar }}
                      style={styles.avatarImage}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={styles.avatarFallback}>
                      <Text style={styles.avatarFallbackText}>{initial}</Text>
                    </View>
                  )}
                </View>
              </Animated.View>
            </Animated.View>
          </View>

          {/* ── Controls ──────────────────────────────────────── */}
          {callState !== 'ended' && (
            <View style={styles.controlsSection}>
              <View style={styles.controlsRow}>
                {/* Mute */}
                <TouchableOpacity
                  style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
                  onPress={() => setIsMuted((v) => !v)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={isMuted ? 'mic-off' : 'mic-outline'}
                    size={24}
                    color={isMuted ? '#333' : '#fff'}
                  />
                </TouchableOpacity>

                {/* End call — centre */}
                <TouchableOpacity
                  style={styles.endCallBtn}
                  onPress={handleEndCall}
                  activeOpacity={0.85}
                >
                  <Ionicons name="call" size={30} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
                </TouchableOpacity>

                {/* Speaker / Camera toggle */}
                {type === 'audio' ? (
                  <TouchableOpacity
                    style={[styles.controlBtn, isSpeakerOn && styles.controlBtnActive]}
                    onPress={() => setIsSpeakerOn((v) => !v)}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={isSpeakerOn ? 'volume-high' : 'volume-medium-outline'}
                      size={24}
                      color={isSpeakerOn ? '#333' : '#fff'}
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.controlBtn, isCameraOff && styles.controlBtnActive]}
                    onPress={() => setIsCameraOff((v) => !v)}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={isCameraOff ? 'videocam-off' : 'videocam-outline'}
                      size={24}
                      color={isCameraOff ? '#333' : '#fff'}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* Second row — extra controls when connected */}
              {callState === 'connected' && (
                <View style={styles.controlsRow}>
                  {/* Flip camera (video only) */}
                  {type === 'video' && (
                    <TouchableOpacity style={styles.controlBtn} activeOpacity={0.75}>
                      <Ionicons name="camera-reverse-outline" size={22} color="#fff" />
                    </TouchableOpacity>
                  )}
                  {/* Add participant */}
                  <TouchableOpacity style={styles.controlBtn} activeOpacity={0.75}>
                    <Ionicons name="person-add-outline" size={22} color="#fff" />
                  </TouchableOpacity>
                  {/* Keypad */}
                  <TouchableOpacity style={styles.controlBtn} activeOpacity={0.75}>
                    <Ionicons name="keypad-outline" size={22} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* ── Ended overlay ─────────────────────────────────── */}
          {callState === 'ended' && (
            <View style={styles.endedOverlay}>
              <Ionicons name="call" size={40} color="rgba(255,255,255,0.4)" />
              <Text style={styles.endedText}>Call Ended</Text>
              <Text style={styles.endedDuration}>{formatDuration(duration)}</Text>
            </View>
          )}
        </LinearGradient>
      </View>
    </Modal>
  );
}
