# Our song

The **Play music** button looks for this exact file:

```
audio/photograph.mp3
```

So the file's full path on the website is `/audio/photograph.mp3`.

## What to do

1. **On your computer**, save a copy of "Photograph" by Ed Sheeran as a file
   named `photograph.mp3` (all lowercase — not `photograph.mp3.txt`).

2. **On GitHub:** open `https://github.com/Moksh0008/S_Birthday` and click the
   **audio** folder in the file list.

3. At the top of that page click **Add file → Upload files**.

4. Drag `photograph.mp3` into the dashed area. Check the name under the upload
   area says `photograph.mp3`.

5. Click the green **Commit changes** button.

That's it — nothing else on the site needs editing. **Play music** then finds
it, plays it, pauses in place and resumes from the same second. The song never
autoplays and never restarts when you scroll.

Until the file is here, pressing Play shows: "No song file yet — add
photograph.mp3 to /audio." Nothing else breaks and no other song is played.

### If you'd rather not use GitHub

Keep the song outside the repo and point the site at it instead — change the
`src:` line in `content.js` (below). That's the only place the file path is set.

## Using a different file

Open `content.js` and change the `src` line:

```js
music: {
  src: "/audio/photograph.mp3",
```

The `src` can be any path the browser can play (`.mp3`, `.m4a`, `.ogg`, `.wav`).
If it points outside this project, the site still has to be able to reach it.

## Volume

The same `music` block has `volume: 0.5` (0 to 1).

## Why the file name must be exactly this

The file has to be named `photograph.mp3` and sit in the `audio` folder, because
`content.js` asks for `/audio/photograph.mp3`. The leading slash means "from the
very top of the website". A different name or folder means a different path, so
either rename the file or change the `src` line to match it.
