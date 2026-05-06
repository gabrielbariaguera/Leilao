// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  baseUrl: "https://leilao-8709f-default-rtdb.firebaseio.com/",
  apiKey: "AIzaSyBiuE1pIViabBhqacZDg5KKWoJzIg8IenU",
  authDomain: "leilao-8709f.firebaseapp.com",
  projectId: "leilao-8709f",
  storageBucket: "leilao-8709f.appspot.com",
  messagingSenderId: "532704358220",
  appId: "1:532704358220:web:731d7f81d15af75bb6a9e9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);

export default app;