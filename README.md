# linzer-examples-ffapp-mobile

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

React Native `0.76` + Expo SDK 52 + Expo Router Mobile Client (`iOS` & `Android`) for **Linzer Examples Full Featured Application** (**Linzer Hub**).

Orchestrated by [`linzer-examples-ffapp`](https://github.com/orlinzer/linzer-examples-ffapp) — see the [Local Development & Clients Guide](https://github.com/orlinzer/linzer-examples-ffapp/blob/dev/docs/usage/local-development.md).

---

## Highlights

- **Shared Design & Core Logic:** Consumes `@ffapp/contracts`, `@ffapp/api-client`, `@ffapp/core` (EN/HE i18n, RTL helper, default-off privacy consent store), and React Native tokens from `@ffapp/tokens/rn`.
- **Hardened Mobile Config Plugin (`plugins/withHardenedSecurity.ts`):** Enforces iOS App Transport Security (`NSAppTransportSecurity`), `PrivacyInfo.xcprivacy`, Android `allowBackup: false`, and strict `network_security_config.xml`.

---

## Prerequisites & Local Run

- **Node.js `24` LTS** & **npm**
- Running Gateway (`-gw`) (via root `./run.sh start` or standalone `-gw`)

```sh
# Install dependencies preserving Expo SDK 52 React 18.3 peer constraints
npm install --legacy-peer-deps

# Start Expo Metro bundler on port 8081 targeting local HTTP Gateway
EXPO_PUBLIC_API_BASE_URL="http://127.0.0.1:4000" npm start
```

### Target URL Tips by Device

- **iOS Simulator:** `http://127.0.0.1:4000`
- **Android Emulator:** `http://10.0.2.2:4000` (`10.0.2.2` routes to host loopback)
- **Physical Device / Expo Go:** Use your workstation's reachable LAN URL (self-signed dev certs on `https://localhost:8443` are rejected unless trusted on the device)

### Verification

```sh
npm run verify   # Runs typecheck + Vitest
```

---

## License

This repository is licensed under the [MIT License](./LICENSE).
