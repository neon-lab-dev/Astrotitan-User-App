// components/RaiseKundliRequest/Step4_KundliType.tsx
import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Control } from 'react-hook-form';
import { SatoshiText } from '../../reusable/Text/SatoshiText';
import { SansText } from '../../reusable/Text/SansText';
import { KundliFormData, TKundliType } from './types';
import { ICONS } from '../../../assets/svg';

type Props = {
  control: Control<KundliFormData>;
  watch: any;
  setValue: any;
};

const kundliTypes: { label: string; value: TKundliType; icon: any }[] = [
  { label: 'Birth Chart', value: 'birthChart', icon: ICONS.birthChart },
  { label: 'Compatibility', value: 'compatibility', icon: ICONS.compatibility },
  { label: 'Career', value: 'career', icon: ICONS.career },
  { label: 'Marriage', value: 'marriage', icon: ICONS.marriage },
  { label: 'Yearly', value: 'yearly', icon: ICONS.yearly },
  { label: 'Love', value: 'love', icon: ICONS.love },
  { label: 'Health', value: 'health', icon: ICONS.health },
  { label: 'Finance', value: 'finance', icon: ICONS.finance },
  { label: 'Education', value: 'education', icon: ICONS.education },
  { label: 'Business', value: 'business', icon: ICONS.business },
  { label: 'Child', value: 'child', icon: ICONS.child },
  {
    label: 'Foreign Travel',
    value: 'foreignTravel',
    icon: ICONS.foreignTravel,
  },
  { label: 'Property', value: 'property', icon: ICONS.property },
  {
    label: 'Dosha Analysis',
    value: 'doshaAnalysis',
    icon: ICONS.doshaAnalysis,
  },
  { label: 'Gemstone', value: 'gemstone', icon: ICONS.gemstone },
];

const Step4_KundliType = ({ watch, setValue }: Props) => {
  const selectedType = watch('kundliType');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SatoshiText style={styles.title}>Select Kundli Type</SatoshiText>
        <SansText style={styles.subtitle}>
          Choose the type of kundli you want
        </SansText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridContainer}
      >
        <View style={styles.grid}>
          {kundliTypes.map(type => {
            const IconComponent = type.icon;
            return <TouchableOpacity
              key={type.value}
              style={[
                styles.typeOption,
                selectedType === type.value && styles.typeOptionActive,
              ]}
              onPress={() => setValue('kundliType', type.value)}
              activeOpacity={0.7}
            >
              <IconComponent width={24} height={24} />
              <SansText
                style={[
                  styles.typeLabel,
                  selectedType === type.value && styles.typeLabelActive,
                ]}
                numberOfLines={2}
              >
                {type.label}
              </SansText>
            </TouchableOpacity>
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#8E8E93',
    lineHeight: 18,
  },
  gridContainer: {
    paddingBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeOption: {
    width: '30%',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#c4c092',
    alignItems: 'center',
  },
  typeOptionActive: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212, 175, 55, 0.06)',
  },
  typeLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'Satoshi-Medium',
    marginTop :4,
  },
  typeLabelActive: {
    color: '#000',
    fontFamily: 'Satoshi-Bold',
  },
});

export default Step4_KundliType;
