// Run with: npm run test:redirects
//
// Every link goes through the same code the extension runs in the browser, with made-up instances.
// It checks where a link is sent, not whether the instances are online.

import assert from "node:assert/strict"
import { beforeEach, describe, test } from "node:test"
import { activeTab, calls, config, events, saveOptions, services, useService, utils } from "./browser.js"

const A = "https://a.example"
const B = "https://b.example"

async function redirect(link, { type = "main_frame", origin, document, incognito = false, force } = {}) {
  const toURL = value => value && new URL(value)
  return services.redirectAsync(toURL(link), type, toURL(origin), toURL(document), incognito, force)
}

// service, frontend, link, where it goes on the instance, where "Redirect To Original" leads
// (left out when it isn't supported for that service, or doesn't lead back to the same page)
// prettier-ignore
const links = [
  ["youtube", "invidious", "https://www.youtube.com/watch?v=UsR08cY8k0A", "/watch?v=UsR08cY8k0A", "https://youtube.com/watch?v=UsR08cY8k0A"],
  ["youtube", "materialious", "https://youtu.be/UsR08cY8k0A?si=abc", "/watch/UsR08cY8k0A"],
  ["youtube", "poketube", "https://www.youtube.com/channel/UCPC0L1d253x-KuMNwa05TpA", "/channel?id=UCPC0L1d253x-KuMNwa05TpA"],
  ["youtubeMusic", "hyperpipe", "https://music.youtube.com/", "/"],
  ["youtubeMusic", "hyperpipe", "https://music.youtube.com/channel/UCPC0L1d253x-KuMNwa05TpA", "/channel/UCPC0L1d253x-KuMNwa05TpA"],
  ["youtubeMusic", "hyperpipe", "https://music.youtube.com/search?q=libre", "/search/libre"],
  ["twitter", "nitter", "https://x.com/libredirect/status/1?s=20&t=abc", "/libredirect/status/1#m", "https://twitter.com/libredirect/status/1"],
  ["twitch", "safetwitch", "https://www.twitch.tv/pokimane", "/pokimane"],
  ["tiktok", "proxiTok", "https://www.tiktok.com/@zoecolletti", "/@zoecolletti", "https://tiktok.com/@zoecolletti"],
  ["reddit", "redlib", "https://www.reddit.com/r/linux/comments/61ns2w", "/r/linux/comments/61ns2w", "https://reddit.com/r/linux/comments/61ns2w"],
  ["reddit", "redlib", "https://redd.it/61ns2w", "/comments/61ns2w", "https://reddit.com/comments/61ns2w"],
  ["reddit", "redlib", "https://i.redd.it/a.png", "/img/a.png"],
  ["imgur", "rimgo", "https://imgur.com/gallery/abc", "/gallery/abc", "https://imgur.com/gallery/abc"],
  ["medium", "scribe", "https://zora.medium.com/title-b714834da28b", "/@zora/title-b714834da28b", "https://medium.com/@zora/title-b714834da28b"],
  ["quora", "quetre", "https://es.quora.com/Que", "/Que?lang=es"],
  ["pinterest", "binternet", "https://www.pinterest.com/aldiukstores/aldi-recipes", "/aldiukstores/aldi-recipes", "https://pinterest.com/aldiukstores/aldi-recipes"],
  ["imdb", "libremdb", "https://www.imdb.com/title/tt23556786", "/title/tt23556786", "https://imdb.com/title/tt23556786"],
  ["fandom", "breezeWiki", "https://naruto.fandom.com/wiki/Naruto", "/naruto/wiki/Naruto", "https://naruto.fandom.com/wiki/Naruto"],
  ["genius", "dumb", "https://genius.com/Doja-cat-demons-lyrics", "/Doja-cat-demons-lyrics"],
  ["urbanDictionary", "ruralDictionary", "https://urbandictionary.com/define.php?term=Roads", "/define.php?term=Roads", "https://urbandictionary.com/define.php?term=Roads"],
  ["stackOverflow", "anonymousOverflow", "https://stackoverflow.com/questions/16330404/title", "/questions/16330404/title", "https://stackoverflow.com/questions/16330404/title"],
  ["stackOverflow", "anonymousOverflow", "https://unix.stackexchange.com/questions/1/title", "/exchange/unix/questions/1/title", "https://unix.stackexchange.com/questions/1/title"],
  ["goodreads", "biblioReads", "https://www.goodreads.com/book/show/3869.A_Brief_History_of_Time", "/book/show/3869.A_Brief_History_of_Time", "https://goodreads.com/book/show/3869.A_Brief_History_of_Time"],
  ["bandcamp", "tent", "https://thorwegian.bandcamp.com/", "/artist.php?name=thorwegian"],
  ["bandcamp", "tent", "https://thorwegian.bandcamp.com/track/just-because", "/release.php?artist=thorwegian&type=track&name=just-because"],
  ["bandcamp", "tent", "https://bandcamp.com/search?q=just because", "/search.php?query=just%20because"],
  ["waybackMachine", "waybackClassic", "https://web.archive.org/web/*/example.com", "/cgi-bin/history.cgi?utf8=✓&q=example.com"],
  ["wikipedia", "wikiless", "https://en.wikipedia.org/wiki/Privacy", "/wiki/Privacy?lang=en", "https://en.wikipedia.org/wiki/Privacy?lang=en"],
  ["maps", "osm", "https://www.google.com/maps/place/Paris/@48.85,2.29,14z", "/search?query=Paris#map=14/48.85/2.29"],
  ["search", "searxng", "https://search.libredirect.invalid/?q=libre", "/?q=libre"],
]

// One link for each service that isn't in the list above
const moreLinks = {
  chatGpt: "https://chatgpt.com/",
  bluesky: "https://bsky.app/profile/bsky.app",
  gelbooru: "https://gelbooru.com/index.php?page=post&s=view&id=1",
  tumblr: "https://www.tumblr.com/staff",
  instagram: "https://www.instagram.com/instagram/",
  bilibili: "https://www.bilibili.com/video/BV1",
  pixiv: "https://www.pixiv.net/en/artworks/1",
  soundcloud: "https://soundcloud.com/artist/track",
  tekstowo: "https://www.tekstowo.pl/piosenka,artist,title.html",
  github: "https://github.com/libredirect/browser_extension",
  reuters: "https://www.reuters.com/world/",
  snopes: "https://www.snopes.com/fact-check/title/",
  ifunny: "https://ifunny.co/picture/title",
  tenor: "https://tenor.com/view/title-gif-1",
  knowyourmeme: "https://knowyourmeme.com/memes/doge",
  instructables: "https://www.instructables.com/title/",
  pastebin: "https://pastebin.com/abcd1234",
  translate: "https://translate.google.com/?sl=en&tl=ar&text=hello",
  googleLens: "https://lens.google.com/uploadbyurl?url=https%3A%2F%2Fexample.com%2Fa.png",
  meet: "https://meet.libredirect.invalid/room",
  sendFiles: "https://send.libredirect.invalid",
  textStorage: "https://paste.libredirect.invalid",
  office: "https://office.libredirect.invalid",
  ultimateGuitar: "https://tabs.ultimate-guitar.com/tab/artist/title-1",
  baiduTieba: "https://tieba.baidu.com/p/1",
  threads: "https://www.threads.net/@zuck",
  deviantArt: "https://www.deviantart.com/artist/art/title-1",
  geeksForGeeks: "https://www.geeksforgeeks.org/title/",
  coub: "https://coub.com/view/abc",
  chefkoch: "https://www.chefkoch.de/rezepte/1/title.html",
}

describe("links", () => {
  for (const [service, frontend, link, path, original] of links) {
    test(`${frontend}: ${link}`, async () => {
      await useService(service, { frontend }, { [frontend]: [A] })
      assert.equal(await redirect(link), A + path)
      if (original) assert.equal(await services.reverse(new URL(A + path)), original)
    })
  }
})

describe("every service and frontend", () => {
  for (const service in config.services) {
    const link = links.find(row => row[0] === service)?.[2] ?? moreLinks[service]

    test(`${service} has a link to test`, () => assert.ok(link, `Add a ${service} link to this file`))
    if (!link) continue

    for (const [frontend, { instanceList }] of Object.entries(config.services[service].frontends)) {
      test(`${service} redirects to ${frontend}`, async () => {
        // Pastebin has no default redirect type, the options page sets it
        await useService(service, { frontend, redirectType: "main_frame" }, instanceList && { [frontend]: [A] })
        const result = await redirect(link)
        assert.equal(typeof result, "string")
        assert.doesNotMatch(result, /undefined|null|NaN/)
        if (instanceList) assert.ok(result.startsWith(A), result)
      })
    }
  }
})

describe("settings", () => {
  const video = "https://www.youtube.com/watch?v=UsR08cY8k0A"
  const embed = "https://www.youtube.com/embed/UsR08cY8k0A"
  const blog = "https://blog.example/post"
  const useYoutube = (settings, instances) =>
    useService("youtube", { frontend: "invidious", ...settings }, { invidious: [A], ...instances })

  test("a service that is turned off is left alone", async () => {
    await useYoutube({ enabled: false })
    assert.equal(await redirect(video), undefined)
  })

  test("the Redirect button works for a service that is turned off", async () => {
    await useYoutube({ enabled: false })
    assert.equal(await redirect(video, { force: true }), `${A}/watch?v=UsR08cY8k0A`)
  })

  test("other websites and other requests are left alone", async () => {
    await useYoutube()
    assert.equal(await redirect("https://example.com/watch?v=UsR08cY8k0A"), undefined)
    assert.equal(await redirect(video, { type: "xmlhttprequest" }), undefined)
  })

  test("redirect only in incognito, for one service", async () => {
    await useYoutube({ redirectOnlyInIncognito: true })
    assert.equal(await redirect(video), undefined)
    assert.equal(await redirect(video, { incognito: true }), `${A}/watch?v=UsR08cY8k0A`)
  })

  test("redirect only in incognito, for all services", async () => {
    await useYoutube({}, { redirectOnlyInIncognito: true })
    assert.equal(await redirect(video), undefined)
    assert.equal(await redirect(video, { incognito: true }), `${A}/watch?v=UsR08cY8k0A`)
  })

  for (const [redirectType, page, frame] of [
    ["main_frame", true, false],
    ["sub_frame", false, true],
    ["both", true, true],
  ]) {
    test(`redirect type ${redirectType}`, async () => {
      await useYoutube({ redirectType, unsupportedUrls: "bypass" })
      assert.equal(await redirect(video), page ? `${A}/watch?v=UsR08cY8k0A` : undefined)
      assert.equal(
        await redirect(embed, { type: "sub_frame", document: blog }),
        frame ? `${A}/embed/UsR08cY8k0A?autoplay=0` : undefined
      )

      await useYoutube({ redirectType, unsupportedUrls: "block" })
      assert.equal(await redirect(video), page ? `${A}/watch?v=UsR08cY8k0A` : "CANCEL")
      assert.equal(
        await redirect(embed, { type: "sub_frame", document: blog }),
        frame ? `${A}/embed/UsR08cY8k0A?autoplay=0` : "CANCEL"
      )
    })
  }

  test("embeds use their own frontend when the main one is a desktop app", async () => {
    await useYoutube({ frontend: "freetube", embedFrontend: "invidious", redirectType: "both" })
    assert.equal(await redirect(video), `freetube://${video}`)
    assert.equal(await redirect(embed, { type: "sub_frame", document: blog }), `${A}/embed/UsR08cY8k0A?autoplay=0`)
  })

  test("Bandcamp pages that don't belong to an artist are left alone", async () => {
    await useService("bandcamp", { frontend: "tent" }, { tent: [A] })
    assert.equal(await redirect("https://bandcamp.com/tag/punk"), undefined)
  })

  test("localhost instance", async () => {
    await useService("twitter", { frontend: "nitter", instance: "localhost" }, { nitter: [A] })
    assert.equal(await redirect("https://x.com/libredirect"), "http://nitter.localhost:8080/libredirect#m")
  })

  test("no instances", async () => {
    await useYoutube({}, { invidious: [] })
    const result = new URL(await redirect(video))
    assert.equal(result.hostname, "no-instance.libredirect.invalid")
    assert.equal(result.searchParams.get("frontend"), "invidious")
    assert.equal(result.searchParams.get("url"), video)
  })

  test("a link opened from the instance itself is not redirected back", async () => {
    await useYoutube()
    assert.equal(await redirect(video, { origin: A }), "BYPASSTAB")
  })

  test("Twitter images can be left alone", async () => {
    const image = "https://pbs.twimg.com/media/a.jpg"
    await useService("twitter", { frontend: "nitter" }, { nitter: [A] })
    assert.ok((await redirect(image, { type: "main_frame" })).startsWith(A))
    await useService("twitter", { frontend: "nitter", disableTwimg: true }, { nitter: [A] })
    assert.equal(await redirect(image, { type: "main_frame" }), undefined)
  })

  test("Google searches are redirected only when asked to", async () => {
    const search = "https://www.google.com/search?q=libre"
    await useService("search", { frontend: "searxng" }, { searxng: [A] })
    assert.equal(await redirect(search), undefined)
    await useService("search", { frontend: "searxng", redirectGoogle: true }, { searxng: [A] })
    assert.equal(await redirect(search), `${A}/?q=libre`)
  })

  test("exceptions", async () => {
    await useYoutube({}, { exceptions: { url: ["https://www.youtube.com/"], regex: ["^https://music\\."] } })
    assert.equal(services.isException(new URL("https://www.youtube.com/")), true)
    assert.equal(services.isException(new URL("https://music.youtube.com/explore")), true)
    assert.equal(services.isException(new URL(video)), false)
  })

  test("an update keeps the settings and drops what no longer exists", async () => {
    await useYoutube({ redirectType: "both" }, { removedService: {} })
    const options = await utils.getOptions()
    options.reddit.frontend = "removedFrontend"
    options.imgur = {}
    options.popupServices = ["youtube", "removedService"]
    await saveOptions(options)

    await services.processUpdate()
    const updated = await utils.getOptions()
    assert.equal(updated.youtube.redirectType, "both")
    assert.deepEqual(updated.invidious, [A])
    assert.ok(!("removedService" in updated))
    assert.deepEqual(updated.popupServices, ["youtube"])
    assert.ok(updated.reddit.frontend in config.services.reddit.frontends)
    assert.ok(updated.imgur.frontend in config.services.imgur.frontends)
  })
})

describe("in the browser", () => {
  const video = "https://www.youtube.com/watch?v=UsR08cY8k0A"
  const [onBeforeRequest] = events.onBeforeRequest.listeners
  const [onCommand] = events.onCommand.listeners

  /** Presses a keyboard shortcut on a page, then waits for the extension to finish. */
  async function press(command, page) {
    activeTab.url = page
    await onCommand(command)
    await new Promise(resolve => setTimeout(resolve, 10))
  }

  beforeEach(async () => {
    await useService("youtube", { frontend: "invidious" }, { invidious: [A, B] })
    calls.tabUpdates.length = 0
    calls.clipboard.length = 0
    activeTab.id++
  })

  test("a page is redirected", async () => {
    const result = await onBeforeRequest({ url: video, type: "main_frame", tabId: activeTab.id })
    assert.ok([A, B].includes(new URL(result.redirectUrl).origin))
    assert.ok(result.redirectUrl.endsWith("/watch?v=UsR08cY8k0A"))
  })

  test("a page in the exceptions is not redirected", async () => {
    await useService("youtube", { frontend: "invidious" }, { exceptions: { url: [video], regex: [] } })
    assert.equal(await onBeforeRequest({ url: video, type: "main_frame", tabId: activeTab.id }), null)
  })

  test("Redirect shortcut", async () => {
    await press("redirect", video)
    assert.equal(calls.tabUpdates.length, 1)
    assert.ok([A, B].includes(new URL(calls.tabUpdates[0]).origin))
  })

  test("Redirect To Original shortcut, and the page stays on the original", async () => {
    await press("reverse", `${A}/watch?v=UsR08cY8k0A`)
    assert.deepEqual(calls.tabUpdates, ["https://youtube.com/watch?v=UsR08cY8k0A"])
    assert.equal(await onBeforeRequest({ url: calls.tabUpdates[0], type: "main_frame", tabId: activeTab.id }), null)
  })

  test("Copy Original shortcut", async () => {
    await press("copyRaw", `${A}/watch?v=UsR08cY8k0A`)
    assert.ok(calls.clipboard.length > 0)
    for (const copied of calls.clipboard) assert.equal(copied, "https://youtube.com/watch?v=UsR08cY8k0A")
  })

  test("Switch Instance shortcut", async () => {
    await press("switchInstance", `${A}/watch?v=UsR08cY8k0A`)
    assert.deepEqual(calls.tabUpdates, [`${B}/watch?v=UsR08cY8k0A`])
  })

  test("force a preferred instance on a page of an instance that isn't in the list", async () => {
    const result = await services.switchInstance(new URL("https://other.example/watch?v=UsR08cY8k0A"), "youtube")
    assert.ok([A, B].includes(new URL(result).origin))
    assert.ok(result.endsWith("/watch?v=UsR08cY8k0A"))
  })
})
