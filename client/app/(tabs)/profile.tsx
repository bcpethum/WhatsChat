import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '@/assets/styles/ProfileScreen.styles';
import { Colors } from '@/constants/Colors';
import { useApp } from '@/context/AppContext';
import Avatar from '@/components/Avatar';

export default function ProfileScreen() {
  const { currentUser, updateUserProfile, logout } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  
  // Local edit states
  const [name, setName] = useState(currentUser.name);
  const [handle, setHandle] = useState(currentUser.handle);
  const [bio, setBio] = useState(currentUser.bio);

  const handleSave = () => {
    if (!name.trim() || !handle.trim()) {
      Alert.alert('Error', 'Name and Username cannot be empty.');
      return;
    }
    updateUserProfile({
      name: name.trim(),
      handle: handle.trim().toLowerCase().replace(/\s/g, ''),
      bio: bio.trim(),
    });
    setIsEditing(false);
    Alert.alert('Success', 'Profile updated successfully.');
  };

  const handleCancel = () => {
    // Revert inputs to context values
    setName(currentUser.name);
    setHandle(currentUser.handle);
    setBio(currentUser.bio);
    setIsEditing(false);
  };

  const handleEditPress = () => {
    setIsEditing(true);
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { flex: 1, backgroundColor: Colors.surface }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          {!isEditing && (
            <TouchableOpacity style={styles.editBtn} onPress={handleEditPress} activeOpacity={0.7}>
              <Ionicons name="pencil" size={16} color={Colors.primary} />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* User Info View Card */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Avatar uri={currentUser.avatar} name={currentUser.name} size={90} />
            {isEditing && (
              <View style={styles.cameraOverlay}>
                <Ionicons name="camera" size={24} color="#fff" />
              </View>
            )}
          </View>
          
          {!isEditing ? (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{currentUser.name}</Text>
              <Text style={styles.userHandle}>@{currentUser.handle}</Text>
              <Text style={styles.userEmail}>{currentUser.email}</Text>
              <Text style={styles.userBio}>{currentUser.bio}</Text>
            </View>
          ) : null}
        </View>

        {/* Editable Form */}
        {isEditing ? (
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>FULL NAME</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Full Name"
                placeholderTextColor={Colors.outlineVariant}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>USERNAME HANDLE</Text>
              <View style={styles.handleRow}>
                <Text style={styles.atSign}>@</Text>
                <TextInput
                  style={[styles.input, styles.handleInput]}
                  value={handle}
                  onChangeText={(v) => setHandle(v.toLowerCase().replace(/\s/g, ''))}
                  placeholder="username"
                  placeholderTextColor={Colors.outlineVariant}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>BIO / STATUS</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={bio}
                onChangeText={setBio}
                placeholder="Status info"
                placeholderTextColor={Colors.outlineVariant}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Actions */}
            <View style={styles.saveWrapper}>
              <TouchableOpacity onPress={handleSave} activeOpacity={0.8}>
                <LinearGradient
                  colors={[Colors.primary, Colors.primaryDim]}
                  style={styles.saveBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} activeOpacity={0.7}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Settings Options List */
          <View>
            <View style={styles.optionsSection}>
              <TouchableOpacity style={styles.optionRow} activeOpacity={0.7}>
                <View style={styles.optionIcon}>
                  <Ionicons name="key" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.optionText}>Account Settings</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionRow} activeOpacity={0.7}>
                <View style={styles.optionIcon}>
                  <Ionicons name="notifications" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.optionText}>Notifications</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionRow} activeOpacity={0.7}>
                <View style={styles.optionIcon}>
                  <Ionicons name="lock-closed" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.optionText}>Privacy & Security</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionRow} activeOpacity={0.7}>
                <View style={styles.optionIcon}>
                  <Ionicons name="help-circle" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.optionText}>Help & Support</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
              </TouchableOpacity>
            </View>

            {/* Logout Section */}
            <View style={styles.signOutSection}>
              <TouchableOpacity
                style={styles.signOutBtn}
                onPress={handleSignOut}
                activeOpacity={0.7}
              >
                <Ionicons name="log-out-outline" size={20} color={Colors.error} />
                <Text style={styles.signOutText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}