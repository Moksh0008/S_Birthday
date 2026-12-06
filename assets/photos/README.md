# Photos

Every picture on the page lives in **this folder**, named exactly as below.
`script.js` finds them automatically — `.jpg` is tried first, then `.jpeg`,
`.png` and `.webp`. To swap a picture, replace the file and keep the name.

## Birthday hero

| File       | Picture                                  | Ratio |
| ---------- | ---------------------------------------- | ----- |
| `pic1.jpg` | The two of you (peach shirt, indoors)     | 4:5   |

## Our story (tap a milestone to open it)

| File       | Milestone                       | Picture                              | Ratio |
| ---------- | ------------------------------- | ------------------------------------ | ----- |
| `pic4.jpg` | 4th grade — St. Alphonsa's      | The school building and its bus      | 3:2   |
| `pic5.jpg` | Avinash College of Commerce     | College uniform, white hearts        | 4:5   |
| `pic6.jpg` | College Day                     | Red tee, black hearts                | 4:5   |
| `pic7.jpg` | Final year — the proposal       | On the red bench, saree              | 4:5   |
| `pic8.jpg` | Still us                        | Spider-Man filter selfie             | 4:5   |

## Gallery

| File        | Picture                                 | Ratio |
| ----------- | --------------------------------------- | ----- |
| `pic10.jpg` | The bow-and-big-eyes filter selfie      | 4:5   |
| `pic12.jpg` | Close-up, pink hearts, yellow tee       | 4:5   |

## If you add a new photo

1. Save it here as `picN.jpg` (any free number).
2. Point one `data-photo="picN"` element in `index.html` at it.
3. For a landscape picture, change that element's `data-ratio` (for example
   `3:2`) so it isn't cropped.

Tips

- Images are cropped to fill their frame, so keep faces near the centre.
- About 1200px on the long edge is plenty; big files slow the page down.
- Captions and descriptions live in `index.html` — search for `data-desc="`.
- The day counter's number is `data-days="1825"` on `#fiveDays` in `index.html`.

## Where these came from

The eight pictures arrived as phone screenshots with the status bar, Google
Photos header and the "Create sticker" bar around them. Those edges were
cropped away, so only the photograph itself is on the page. The school photo
was 300×200, so it was enlarged to 600×400 to stay crisp on a phone screen —
it will always be a little softer than the others.
