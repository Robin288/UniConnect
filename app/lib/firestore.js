import { getFirestore } from "firebase/firestore";
import { app } from "./firebaseclient";

export const db = getFirestore(app);
