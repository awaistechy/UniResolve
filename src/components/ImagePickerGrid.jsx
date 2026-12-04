import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
export default function ImagePickerGrid({images, onChange}) {
  const pick = async () => {
    if (images.length >= 3) return;
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 3 - images.length,
      quality: 0.7,
      includeBase64: false,
    });
    if (!result.didCancel && !result.errorCode)
      onChange(
        [...images, ...(result.assets || []).filter(a => a.uri)].slice(0, 3),
      );
  };
  return (
    <View style={s.wrap}>
      {images.map((img, i) => (
        <View key={img.uri || i} style={s.item}>
          <Image source={{uri: img.uri}} style={s.image} />
          <TouchableOpacity
            style={s.remove}
            onPress={() => onChange(images.filter((_, idx) => idx !== i))}>
            <Icon name="close" color="#fff" size={15} />
          </TouchableOpacity>
        </View>
      ))}
      {images.length < 3 ? (
        <TouchableOpacity style={s.add} onPress={pick}>
          <Icon name="image-plus" size={26} color="#4F46E5" />
          <Text style={s.addText}>Add photo</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: {flexDirection: 'row', gap: 12, flexWrap: 'wrap'},
  item: {width: 92, height: 92, borderRadius: 12, overflow: 'visible'},
  image: {width: 92, height: 92, borderRadius: 12},
  remove: {
    position: 'absolute',
    right: -6,
    top: -6,
    backgroundColor: '#EF4444',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: {
    width: 92,
    height: 92,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#A5B4FC',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  addText: {fontSize: 11, color: '#4F46E5', fontWeight: '600'},
});
