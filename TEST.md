# Test

- Check redirects.
- Redirect to original.
- Force preferred instance: Load an instance link using the recycle button next
  to the frontend in the popup menu to force the site to load in the preferred
  instance.
- Switch instance.
- Copy original links.
- Keyboard shortcuts.

## Automated tests

`npm run test:redirects` checks most of the above in Node, without a browser, a
network connection or `pnpm install`. The links and the expected results are in
[tests/redirects.test.js](./tests/redirects.test.js). When you add a service, add
a link for it there.

It doesn't check that the instances are online, the popup and options pages, or
syncing settings.

## Websites

> [!NOTE]
>
> So there are many new and removed frontends. Add or remove them as needed.

- YouTube: <https://www.youtube.com/watch?v=UsR08cY8k0A>.
- YouTube Music (tested with YouTube turned off):
  - Homepage: <https://music.youtube.com>.
  - Page: <https://hyperpipe.surge.sh/channel/UCPC0L1d253x-KuMNwa05TpA>.
  - Explore: <https://hyperpipe.surge.sh/explore>.
- YT Embeds:
  <https://famiboards.com/threads/nintendo-switch-sports-announced-launches-april-29th-update-main-theme-in-threadmarks.1907>.
- Twitch: <https://www.twitch.tv/pokimane>.
- TikTok: <https://www.tiktok.com/@zoecolletti>.
- Reddit & Imgur (embeds): <https://www.reddit.com/61ns2w>.
- Medium:
  <https://zora.medium.com/so-what-if-they-did-thoughts-on-affirmative-action-b714834da28b>.
- Quora:
  <https://www.quora.com/What-is-the-equivalent-weight-of-hydrochloric-acid>.
- Pinterest: <https://www.pinterest.com/aldiukstores/aldi-recipes>.
- IMDb:
  <https://www.imdb.com/title/tt23556786>. <!-- Note: Check if new URL schemes are supported upstream -->
- Fandom: <https://naruto.fandom.com>.
- Genius: <https://genius.com/Doja-cat-demons-lyrics>.
- Urban Dictionary: <https://urbandictionary.com/define.php?term=Roads>.
- Stack Overflow:
  <https://stackoverflow.com/questions/16330404/how-to-remove-remote-origin-from-a-git-repository>.
- Goodreads: <https://www.goodreads.com/book/show/3869.A_Brief_History_of_Time>.
- Bandcamp: <https://thorwegian.bandcamp.com/track/just-because>.
- Internet Archive:
  <https://web.archive.org/web/20230131222432if_/https://www.dailymail.co.uk/news/article-11687675/Army-spied-lockdown-critics-Sceptics-including-Peter-Hitchens-suspected-watched.html>.
