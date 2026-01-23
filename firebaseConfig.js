import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getReactNativePersistence,
  initializeAuth
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyBLMQ1Y95-PLiLMjWjfS3nHgQnFg7zsJJY",
  authDomain: "huyfood.firebaseapp.com",
  projectId: "huyfood",
  storageBucket: "huyfood.firebasestorage.app",
  messagingSenderId: "93805771116",
  appId: "1:93805771116:web:050c3f02fb788228ab9b49"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Sửa lỗi: (0 , _firebaseAuth.getReactNativePersistence) is not a function
export const auth = initializeAuth(app, {
  persistence: Platform.OS === 'web'
    ? browserLocalPersistence
    : getReactNativePersistence(ReactNativeAsyncStorage)
});