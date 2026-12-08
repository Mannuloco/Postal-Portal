# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

### Connecting to the API from Android

On Android, the app uses the Expo development server's host for the API when
available, falling back to `10.0.2.2:5164` for an Android emulator. On a
physical Android device, you can set `EXPO_PUBLIC_API_URL` to the API server's
LAN URL, for example `http://192.168.1.20:5164`. The phone and computer must be
on the same network, and the API must listen on the computer's network interface.

For a local ASP.NET API, that can be started with:

```bash
dotnet run --urls http://0.0.0.0:5164
```

After changing `EXPO_PUBLIC_API_URL`, restart Expo so it picks up the new value.
The postal list uses the authenticated `GET /api/Postales` endpoint. Put local
postal images in `assets/images/` with the same filename as the API's `archivo`
value; missing images use `no encontrada.png`.

<<<<<<< HEAD
<<<<<<< HEAD
## CodeRabbit coding agent (administrators only)

The Account tab links to a CodeRabbit coding-agent screen. The server accepts
requests only when the caller presents a valid HS256 JWT with the configured
issuer, audience, and administrator role. CodeRabbit works on the fixed
repository/branch configured on the server. A ready patch is automatically
delivered as a stacked pull request; it is never merged automatically.

The Expo API routes are in `src/app/api/coderabbit/`. Deploy the Expo Router
server (the project already uses `web.output: "server"`) and set the environment
variables from `.env.example` in the **server hosting environment**. Do not put
`CODERABBIT_API_KEY` or `POSTAL_API_JWT_SECRET` in any `EXPO_PUBLIC_*` variable,
app bundle, or chat. `POSTAL_API_JWT_SECRET`, issuer, audience, and role claim
must match the ASP.NET authentication service. This implementation verifies
HS256 tokens only; it fails closed if auth settings are missing or the caller
is not an administrator.

For native builds, set `EXPO_PUBLIC_CODERABBIT_AGENT_URL` to the deployed Expo
server origin. Web uses the current origin when this variable is blank. The
CodeRabbit API key must belong to a CodeRabbit organization with Coding Agent
access to the configured GitHub repository. Set `CODERABBIT_REPOSITORY_ID` and
`CODERABBIT_BRANCH`; optionally set exactly one of `CODERABBIT_ORG_ID` or
`CODERABBIT_ORG_NAME`.

The agent API has no task-status webhooks, so the app polls CodeRabbit every 10
seconds. Once a patch is ready, the server requests a pull request. The
`.github/workflows/validate.yml` workflow runs `npm ci`, lint, TypeScript, and
Node tests for pull requests. Configure GitHub branch protection to require the
`Lint, typecheck, and tests` check if merging must be blocked until it passes.
The project must be pushed to a GitHub repository and connected to CodeRabbit
before end-to-end task creation or delivery can work.

=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
=======
>>>>>>> 5f90610b99def335e0224c080dffdc51a6f6107e
In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
