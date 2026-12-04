import React, {useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import InputField from '../../components/InputField';
import GradientButton from '../../components/GradientButton';
import ErrorBanner from '../../components/ErrorBanner';
import ImagePickerGrid from '../../components/ImagePickerGrid';
import {auth, firestore} from '../../services/firebase';
import {submitComplaint} from '../../services/complaintService';
import {colors} from '../../theme';
export default function SubmitComplaintScreen({navigation}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (title.trim().length < 4) {
      setError('Title must contain at least 4 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must contain at least 10 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const snap = await firestore()
        .collection('users')
        .doc(auth().currentUser.uid)
        .get();
      const profile = snap.data() || {};
      await submitComplaint({
        user: {uid: auth().currentUser.uid, ...profile},
        title,
        description,
        images,
      });
      navigation.navigate('Complaints');
    } catch (e) {
      setError(
        e.message ||
          'Unable to submit complaint. Check your connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <ScreenShell
      title="New complaint"
      subtitle="Describe the issue and we’ll route it">
      <View style={s.card}>
        <ErrorBanner message={error} />
        <InputField
          label="Complaint title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Wi-Fi not working in lab"
          icon="format-title"
          autoCapitalize="sentences"
          autofocus={true}
        />
        <InputField
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Explain the issue and where it happened..."
          multiline
          autoCapitalize="sentences"
        />
        <Text style={s.label}>Supporting photos (up to 3)</Text>
        <ImagePickerGrid images={images} onChange={setImages} />
        <View style={s.ai}>
          <Icon name="robot-outline" size={24} color={colors.info} />
          <View style={{flex: 1}}>
            <Text style={s.aiTitle}>Automatic AI routing</Text>
            <Text style={s.aiText}>
              UniResolve will classify your complaint and email it to the
              appropriate university department after submission.
            </Text>
          </View>
        </View>
        <GradientButton
          title="Submit complaint"
          icon="send"
          loading={loading}
          onPress={submit}
        />
        <Text style={s.note}>
          You’ll receive an app notification when routing and department email
          delivery have been processed.
        </Text>
      </View>
    </ScreenShell>
  );
}
const s = StyleSheet.create({
  card: {backgroundColor: '#fff', padding: 18, borderRadius: 18, elevation: 3},
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
    marginTop: 3,
  },
  ai: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    padding: 14,
    marginVertical: 18,
  },
  aiTitle: {fontSize: 13, fontWeight: '700', color: '#1D4ED8'},
  aiText: {fontSize: 13, color: '#1E40AF', marginTop: 4},
  note: {
    fontSize: 12,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
  },
});
