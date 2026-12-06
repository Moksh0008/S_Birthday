# Our song

The **Play music** button looks for this exact file:

```
audio/photograph.mp3
```

So the file's full path on the website is `/audio/photograph.mp3`.

## What to do

1. Get your own legally obtained copy of **"Photograph" by Ed Sheeran**.
2. Rename it to `photograph.mp3`.
3. Drop it in this folder (`audio/`).

Nothing else needs changing. The button then plays it, pauses it in place and
resumes from the same second. The song never autoplays and never restarts when
you scroll to another section.

Until the file is here, pressing Play shows a small note that says
"No song file yet — add photograph.mp3 to /audio." Nothing else on the page
breaks, and no other song is substituted.

## Using a different file

Open `content.js` and change one line:

```js
music: {
  src: "/audio/photograph.mp3",
  ...
}
```

The `src` can be any path to any audio file the browser can play (`.mp3`,
`.m4a`, `.ogg`, `.wav`).

## Volume

The same `music` block has `volume: 0.5` (0 to 1). It is the starting volume;
the listener can change it on their own device.
