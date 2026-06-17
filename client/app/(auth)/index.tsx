import { styles } from '@/assets/styles/AuthScreen.styles'
import { Colors } from '@/constants/Colors'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View, ActivityIndicator, Alert } from 'react-native'
import { TextInput } from 'react-native-gesture-handler'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SvgXml } from 'react-native-svg'
import { useApp } from '@/context/AppContext'

type Mode = "login" | "register"

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login")
  const [name, setName] = useState("")
  const [handle, setHandle] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const { login, register } = useApp();

  const svgMarkup = '<svg width="53" height="48" viewBox="0 0 53 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M28.5 48c13.254 0 24-10.745 24-24S41.753 0 28.5 0c-13.256 0 0 10.745 0 24s-13.256 24 0 24" fill="#1e2939"/><circle cx="10.5" cy="24" r="10.5" fill="#1e2939"/></svg>'

  const handleSubmit = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in email and password fields.");
      return;
    }
    
    if (mode === "register") {
      if (!name.trim() || !handle.trim()) {
        Alert.alert("Error", "Please fill in all registration fields.");
        return;
      }
    }

    setLoading(true);
    // Simulate minor network delay
    setTimeout(() => {
      try {
        if (mode === "login") {
          login(email);
        } else {
          register(name, handle, email);
        }
      } catch (err) {
        Alert.alert("Error", "Failed to authenticate. Please check your credentials.");
      } finally {
        setLoading(false);
      }
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.kav} behavior={Platform.OS === "ios" ? "padding" : undefined} >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Logo */}
          <View style={styles.logoRow}>
            <LinearGradient colors={[Colors.primary, Colors.primaryContainer]} style={styles.logoBox}>
              <SvgXml xml={svgMarkup} width="50%" height="50%" />
            </LinearGradient>
            <Text style={styles.appName}>ChatApp</Text>
          </View>

          {/* Hero text*/}
          <Text style={styles.heading}>{mode === "login" ? "Welcome Back ✌️" : "Create account"}</Text>
          <Text style={styles.subheading}>
            {mode === "login" ? "Sign in to continue chatting" : "Fill in your details to get started."}
          </Text>

          {/* Form */}
          <View style={styles.form}>
            {mode === "register" && (
              <>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Full Name</Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor={Colors.outlineVariant}
                    autoCapitalize="words"
                  />
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Username Handle</Text>
                  <View style={styles.handleRow}>
                    <Text style={styles.atSign}>@</Text>
                    <TextInput
                      style={[styles.input, styles.handleInput]}
                      value={handle}
                      onChangeText={(v) => setHandle(v.toLowerCase().replace(/\s/g, ""))}
                      placeholder="username"
                      placeholderTextColor={Colors.outlineVariant}
                      autoCapitalize="none"
                    />
                  </View>
                </View>
              </>
            )}

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={Colors.outlineVariant}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={Colors.outlineVariant}
                secureTextEntry
              />
            </View>

            {/* Submit Button */}
            <View style={styles.btnWrapper}>
              <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
                <LinearGradient
                  colors={[Colors.primary, Colors.primaryDim]}
                  style={styles.btn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.btnText}>
                      {mode === "login" ? "Sign In" : "Sign Up"}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Toggle mode */}
            <View style={styles.toggleRow}>
              <Text style={styles.toggleText}>
                {mode === "login" ? "Don't have an account?" : "Already have an account?"}
              </Text>
              <TouchableOpacity onPress={() => setMode(mode === "login" ? "register" : "login")}>
                <Text style={styles.toggleLink}>
                  {mode === "login" ? "Sign Up" : "Sign In"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}