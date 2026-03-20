import { RootStackParamList } from '@/app/(tabs)';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type NavProp = StackNavigationProp<RootStackParamList>;

export default function LoginScreen(){
    const navigation = useNavigation<NavProp>();
    return(
        <ScrollView>
            <View>

            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({

});