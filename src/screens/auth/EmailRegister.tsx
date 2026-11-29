/* eslint-disable react-native/no-inline-styles */
import { useForm } from 'react-hook-form';
import { useSignupMutation } from '../../redux/features/auth/authApi';
import { useNavigation } from '@react-navigation/native';
import AnimatedScreen from '../../components/layout/AnimatedScreen';
import { StyleSheet, View } from 'react-native';
import AuthTitle from '../../components/auth/AuthTitle';
import FormInput from '../../components/reusable/InputField/FormInput';
import { SansText } from '../../components/reusable/Text/SansText';
import ReusableButton from '../../components/reusable/ReusableButton/ReusableButton';
import AuthSecondaryNavigation from '../../components/auth/AuthSecondaryNavigation';
import TermsAndConditions from '../../components/auth/TermsAndConditions';
import AuthLayout from '../../components/layout/layouts/AuthLayout';
import CountrySelector from '../../components/auth/CountrySelector';
import React, { useState } from 'react';
import BottomSheetService from '../../redux/features/ui/GlobalSheet/BottomSheetService';
import CountryBottomSheet from '../../components/auth/CountryBottomSheet';
import AsyncStorage from '@react-native-async-storage/async-storage';

type RegisterForm = {
  email: string;
  role: string;
};

export default function EmailRegister() {
  // COUNTRY STATE
  const [country, setCountry] = useState({
    name: 'India',
    code: 'IN',
    callingCode: '91',
    flag: '🇮🇳',
  });

  const { control, handleSubmit, watch } = useForm<RegisterForm>({
    defaultValues: {
      email: '',
      role: 'user',
    },
    mode: 'onBlur',
  });
  const navigation = useNavigation<any>();

  const email = watch('email');
  const [signup, { isLoading, error }] = useSignupMutation();

  const isGmail = (email: string) => {
    return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email);
  };

  // Check if email is valid Gmail
  const isEmailValid = email ? isGmail(email) : false;

  const onSubmit = async (data: RegisterForm) => {
    try {
      // ✅ Persist selected country for later use
      // 🔧 ADAPT: confirm these two method names match your Storage service API.
      // If your service uses a dedicated method (e.g. Storage.setCountry),
      // replace the JSON.stringify line with that call.
      await AsyncStorage.setItem('selectedCountry', JSON.stringify(country));

      const payload = {
        email: data.email,
        phoneNumber: '',
        role: 'user',
      };

      await signup(payload).unwrap();

      navigation.navigate({
        name: 'OTPScreen',
        params: {
          source: 'signup',
          email: data.email,
        },
      });
    } catch (err: any) {
      console.log('SIGNUP ERROR:', err);
    }
  };

  const openCountryBottomSheet = () => {
    BottomSheetService.open(
      React.createElement(CountryBottomSheet, {
        selectedCountry: country,
        onSelectCountry: (selected: any) => {
          setCountry({
            name: selected.name,
            code: selected.code,
            callingCode: selected.callingCode,
            flag: selected.flag,
          });
          if (selected.code !== 'IN') {
            navigation.navigate('RegisterWithEmail');
          }
          BottomSheetService.close();
        },
        onClose: () => BottomSheetService.close(),
      }),
      {
        height: '85%',
        hasGradient: false,
      },
    );
  };

  return (
    <AuthLayout>
      <AnimatedScreen>
        <View style={styles.container}>
          <View>
            <AuthTitle
              title="Create Account"
              children="Select your country and enter your email address to continue"
            />

            <View style={{ marginTop: 26, marginBottom: 24, gap: 8 }}>
              <CountrySelector
                label="Country"
                value={country.name}
                flag={country.flag}
                onPress={openCountryBottomSheet}
              />

              <FormInput
                control={control}
                name="email"
                label="Email Address"
                variant="text"
                placeholder="Enter email"
                rules={{
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email address',
                  },
                }}
              />

              {/* API ERROR */}
              {error && (
                <SansText style={styles.apiError}>
                  {(error as any)?.data?.message || 'Login failed'}
                </SansText>
              )}
            </View>

            <ReusableButton
              title="Send OTP"
              variant="solid"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
              disabled={!isEmailValid}
            />
          </View>
          <View style={{ gap: 24 }}>
            <AuthSecondaryNavigation
              question="Old User?"
              option=" Login"
              action={() => navigation.replace('LoginWithEmail')}
            />
            <TermsAndConditions />
          </View>
        </View>
      </AnimatedScreen>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  apiError: {
    color: '#C2371E',
    fontFamily: 'GeneralSans-Medium',
    textAlign: 'left',
    fontSize: 14,
  },
});