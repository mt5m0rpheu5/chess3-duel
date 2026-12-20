# Bot clips

Short silent MP4 loops the bot sends (server `BOT_MEDIA_URL`, default `<game URL>bot/`):

- `welcome.mp4` with the /start welcome: a move, drawing a card, playing Light Cannon and its laser (12.6 s)
- `learn-1.mp4`, `learn-2.mp4`, `learn-3.mp4` with the 3 /learn steps: moving, drawing, playing a card

Recorded from the real game (index.html) in headless Chromium at 390x780, 2x, then cropped and scaled to 540 px wide, H.264, 30 fps. Re-record them when the board or cards change. `welcome.mp4` is also the clip to upload as the bot's description video in @BotFather.
