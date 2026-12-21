import { combineReducers, configureStore } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persistReducer, persistStore } from "redux-persist";

import authReducer from "./auth/auth.slice";
import reelReducer from "./reels/reels.slice";
import storageReducer from "./storage/storage.slice";

const authPersistConfig = {
  key: "auth",
  storage: AsyncStorage,
  whitelist: ["user", "isAuthenticated"],
};

const storagePersistConfig = {
  key: "storage",
  storage: AsyncStorage,
  whitelist: [
    "videoUri",
    "video",
    "videoMimeType",
    "thumbnailUri",
    "thumbnail",
    "thumbnailMimeType",
  ],
};

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  reels: reelReducer,
  storage: persistReducer(storagePersistConfig, storageReducer),
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
