# Dum Ghar — biryani restaurant website

Next.js + React Three Fiber + Zustand.

## Run
    npm install
    npm run dev
http://localhost:3000 kholo.

## Images
- `public/art/`: transparent 3D renders (Blender script: `render/render.py`). Ye photographs nahi hain.
- Asli photos lagani hon to `PHOTOS.md` dekho; `images-src/<id>.jpg` rakhte hi woh render ki jagah le leti hai.
- AI se banani hon to `IMAGE_PROMPTS.md` mein prompts hain.

## Kahan kya badalna hai
- Naam, dishes, prices, combos, offers: `lib/dishes.js`
- Har section: `components/sections/`
- Design: `app/globals.css`

## Demo ki limits
Backend aur payment nahi hai. Page refresh par cart khali ho jata hai.
