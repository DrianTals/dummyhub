# DummyHub

A vanilla HTML, CSS, and JavaScript ES-module SPA using the DummyJSON API.

## Project files
- `index.html`: the application shell
- `css/styles.css`: responsive styling
- `js/main.js`: app startup and session restoration
- `js/router.js`: hash routes and route guards
- `js/api.js`: all HTTP requests
- `js/state.js`: central state
- `js/utils.js`: reusable pure helpers
- `js/views/`: route-specific view rendering and event handling

## Demo login
DummyJSON example account: `emilys` / `emilyspass`.

## Important browser limitation
This project uses JavaScript ES modules (`import`/`export`). Current Chrome normally blocks module imports when `index.html` is opened by double-clicking it under `file://`. The project specification itself recommends a local static server and says direct file opening will not load modules. Confirm your professor's approved execution setup before your final walkthrough.

## API behavior
DummyJSON write endpoints simulate writes; they do not permanently change server data. This app updates its local state for the session.


## Running the project (without a local server)

1. Extract the ZIP file.
2. Open the `dummyhub` folder.
3. Double-click `index.html` to open it in Chrome.
4. Press F12 and check the Console if something does not load.

This version uses regular JavaScript files loaded with ordinary `<script>` tags. It does not use `import`, `export`, or `type="module"`. The scripts are loaded in dependency order. API requests use the public DummyJSON service and require an internet connection.
