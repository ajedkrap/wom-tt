# WOM Tech Test — React Native

Mobile app built with bare React Native (CLI, not Expo) for the WOM Finance frontend technical test.

## Features

- **Login** with email + password validation
- **JWT** auth (HS256, 1-hour expiry) signed client-side, stored in AsyncStorage
- Auto-logout on token expiry, enforced via axios request interceptor
- **Home** — product list from [DummyJSON](https://dummyjson.com), pull-to-refresh, loading/error/empty states
- **Detail** — full product info, reuses the same list-item component at the top
- Light + dark mode (follows system)
- Reusable components, axios client with interceptors, typed `SessionExpiredError`

## Tech

- React Native 0.85.2 (bare workflow — `@react-native-community/cli`, no Expo)
- React Navigation 7 (native stack)
- Axios
- AsyncStorage
- TypeScript
- `react-native-pure-jwt` for HS256 signing

## Run

```bash
npm install
cd ios && pod install && cd ..    # iOS only

npm run android
# or
npm run ios
```

## Test account

The JWT is generated client-side, so any valid email + password (≥ 6 chars) signs you in. For the reviewer:

- **Email:** `test@wom.com`
- **Password:** `Test1234`

Any other credentials return an "Invalid email or password" error. Defined in [src/auth/credentials.ts](src/auth/credentials.ts).


## APK

Release APK download: [Google Drive Link](https://drive.google.com/drive/folders/1j2XW9XizXJeVXRXoVzToDqXSKoal-Red?usp=drive_link)

## Project structure

```
src/
  api/           axios client + product endpoints + typed errors
  auth/          jwt sign/decode + AuthContext
  components/    ListItem, LoadingView, ErrorView, EmptyState
  screens/       Login, Home, Detail
  navigation/    RootNavigator (auth stack ↔ app stack)
  theme/         useTheme hook (light/dark)
  utils/         validators
```

## Notes

- Token expiry is enforced in [src/api/client.ts](src/api/client.ts) via a request interceptor that throws `SessionExpiredError`. Screens catch it and call `logout()` from `AuthContext`.
- JWT decoding is done manually — `react-native-pure-jwt`'s `decode` round-trips `exp` through native `Date` objects with sub-second precision loss.
- `ListItem` is memoized and receives a stable `onPressId` callback so `FlatList` re-renders only changed rows.
