# Photos

Drop your real photographs in **this folder** using these exact file names.
`script.js` picks them up automatically — `.jpg` is tried first, then `.jpeg`,
`.png` and `.webp`. Until a file exists, a styled placeholder stays in place,
so there are never broken images.

## Birthday section

| File       | Where it appears | Mood | Suggested ratio |
| ---------- | ---------------- | ---- | --------------- |
| `pic1.jpg` | Birthday hero polaroid | Warm, celebratory | 4:5 |

## Our story (tap a milestone to open it)

| File       | Milestone | Mood | Suggested ratio |
| ---------- | --------- | ---- | --------------- |
| `pic4.jpg` | 4th grade — St. Alphonsa's School | Nostalgic | 4:5 |
| `pic5.jpg` | Avinash College of Commerce | Nostalgic | 4:5 |
| `pic6.jpg` | College Day | Playful | 1:1 |
| `pic7.jpg` | Final year — the proposal | Emotional | 4:5 |
| `pic8.jpg` | Still us — a recent photo | Celebrating | 4:5 |

## Gallery

| File        | Where it appears | Mood | Suggested ratio |
| ----------- | ---------------- | ---- | --------------- |
| `pic10.jpg` | Gallery 1 — us, unedited | Funny | 4:5 |
| `pic12.jpg` | Gallery 2 — your face, mid-laugh | Nostalgic | 1:1 |

`pic2`, `pic3`, `pic9`, `pic11` and `pic13`–`pic15` are free for later; nothing
on the page uses them at the moment.

Tips

- Images are cropped to fill their frame, so keep faces near the centre.
- About 1200px on the long edge is plenty; big files slow the page down.
- Captions and descriptions live in `index.html` — search for `data-desc="`.
- The dashed "Your memory" boxes and `[IMAGE PLACEHOLDER]` comments in
  `index.html` are the editing markers: replace the text, then delete the box.
- The day counter's number is `data-days="1825"` on `#fiveDays` in `index.html`.
