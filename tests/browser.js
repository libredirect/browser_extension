// A small stand-in for the browser, just enough to load the extension's scripts in Node.
// Nothing here touches the network: /config.json is read from src/, and every other request fails.

import { readFile } from "node:fs/promises"

const storage = {}
const onChanged = []

function event() {
  const listeners = []
  return { listeners, addListener: listener => listeners.push(listener) }
}

/** What the extension did to the browser, for the tests to look at. */
export const calls = { tabUpdates: [], clipboard: [] }

/** Listeners registered by background.js. */
export const events = {
  onBeforeRequest: event(),
  onCommand: event(),
}

export const activeTab = { id: 1, url: "" }

function define(name, value) {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
}

define("window", globalThis)
define("navigator", { clipboard: { writeText: text => calls.clipboard.push(text) } })
define("XMLHttpRequest", class {
  open() {}
  send() {
    throw new Error("The tests don't use the network")
  }
})
define("fetch", async url => {
  if (url !== "/config.json") throw new Error(`Unexpected request: ${url}`)
  return new Response(await readFile(new URL("../src/config.json", import.meta.url)))
})
define("browser", {
  runtime: {
    getBrowserInfo: () => ({ name: "Firefox" }),
    getManifest: () => ({ version: "0.0.0" }),
    getPlatformInfo: callback => callback({ os: "linux" }),
    getURL: path => `moz-extension://libredirect${path}`,
    onInstalled: event(),
    onMessage: event(),
  },
  storage: {
    local: {
      get: (key, callback) => callback(structuredClone({ [key]: storage[key] })),
      set: (values, callback) => {
        Object.assign(storage, structuredClone(values))
        Promise.all(onChanged.map(listener => listener())).then(() => callback?.())
      },
      clear: callback => {
        for (const key in storage) delete storage[key]
        callback?.()
      },
    },
    onChanged: { addListener: listener => onChanged.push(listener) },
  },
  tabs: {
    query: (_, callback) => callback([activeTab]),
    update: (...args) => {
      const callback = typeof args.at(-1) === "function" ? args.pop() : undefined
      calls.tabUpdates.push(args.at(-1).url)
      callback?.(activeTab)
    },
    onRemoved: event(),
  },
  webRequest: { onBeforeRequest: events.onBeforeRequest },
  commands: { onCommand: events.onCommand },
  contextMenus: { create: () => {}, onClicked: event() },
  i18n: { getMessage: key => key },
})

export const config = JSON.parse(await readFile(new URL("../src/config.json", import.meta.url), "utf8"))
export const { default: services } = await import("../src/assets/javascripts/services.js")
export const { default: utils } = await import("../src/assets/javascripts/utils.js")
await import("../src/pages/background/background.js")

export function saveOptions(options) {
  return new Promise(resolve => browser.storage.local.set({ options }, resolve))
}

/** Restores the default settings, then turns on one service with the given settings. */
export async function useService(service, settings = {}, instances = {}) {
  await services.initDefaults()
  const options = await utils.getOptions()
  for (const name in config.services) options[name].enabled = name === service
  Object.assign(options[service], settings)
  await saveOptions({ ...options, ...instances })
}
