# Music

The opening has a music button that never autoplays. Put a song here as:

```
assets/music/our-song.mp3
```

It loops gently and the button behaves the same as before — play, then mute.

The path and volume live in `content.js` under `music`, so you can rename the
file or change `music.src` there.

Until a file exists at that path, the button plays a soft generated ambience
built with the Web Audio API (no files, no downloads). Replace it by simply
adding your song with the name above.

Keep the file reasonably small — around 3–6 MB — so the page stays quick on
mobile data.
