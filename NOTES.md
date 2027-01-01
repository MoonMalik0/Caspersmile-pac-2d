# Mint Run, the flat 2D concept

A second concept for the pitch: a flat 2D maze game with the same discounts and the same rules as the 3D one. The 3D pitch is in `game-crooked-town-pitch`, the full game in `game-crooked-town`. Neither has been changed.

## The idea: the maze is the prize

The discount is printed right across the maze, as big as the screen. It starts dark and lights up piece by piece: every mint you eat makes the blocks beside it brighter, and with the last one they are fully lit. After the last mint of all, the lanes close and only the £5, £10 or £30 is left. Your ghost jumps on top of it, with the code beside it.

Levels 2, 4 and 5 win nothing, so they have a smile, a pair of aligners and the ghost instead of a number.

**The colours are dark on purpose.** Every level has a deep background of its own, with the lanes darker still, so the ghost, the mints and the sweets are the brightest things on the screen. Each discount keeps one colour all the way through, from the popup to the win: £5 is blue, £10 is lavender and £30 is white.

## How it goes

1. **Title**, with a still popup over it: **Major discounts**, with £30, £10 and £5 and the levels that win them. Play in the popup starts the game, the X closes it.
2. **The note.** What we're offering for free: Level 1 £5, Level 3 £10, Level 6 £30. Under it: "You keep the highest discount you win. Discounts can't be combined. Fail level 6? Try again after 24 hours." Button: Agree.
3. **How to play.** The four arrow keys are the walls of a small maze, and the ghost runs round them when you press one. Button: Start game.
4. **Six levels.** Eat every mint and keep away from the sweets. An impression kit fills the lanes with putty, which holds the sweets still so you can pop them. Three lives a level.
5. **Clear level 1, 3 or 6** and you win its amount.

Every maze comes in two shapes: a wide one for computers, and a tall one for phones held upright.

## The popup with the major discounts

- It opens every time the title screen opens, and stays until the player presses Play, the X or Escape. Pressing beside it does nothing. It no longer opens once there is nothing better left to win.
- Nothing in it moves. The game draws it from the amounts in `js/offer.js`, so it is always right when an amount changes.
- While level 6 is closed, the line in it says when it opens again.
- To leave it out, set `show: false` under `popup` in `js/offer.js`.

## Only the highest prize counts

The prizes do not add up. £5 and then £10 makes £10, not £15.

- **A new prize replaces the one before.** The game says "It replaces your £5", and the £5 code is gone. There is never more than one code on screen.
- **Failing takes nothing away.** Whoever has £10 and fails level 6 sees "You still have £10", with that code.

## Failing level 6 closes it for 24 hours

- A try is three lives. When they are gone, level 6 closes for 24 hours. The time counts down on the screen and in the list of levels.
- Until then the player has the £10 to use, and can play levels 1 to 5 again.
- After 24 hours it opens and **the £30 can be won again**. If a failed try should lose the £30 for good, change `oneTry: false` to `oneTry: true` in `js/offer.js`. The level then opens again after 24 hours only to be played, and the player keeps the £10. Change the last line of the note in the same file to match.
- Levels 1 to 5 can be tried again straight away, and the mints already eaten stay eaten.
- Leaving the level, closing the page or starting a new game does not give new lives or shorten the wait.

## Before you show it

- Open `index.html` with a double-click. Everything is in this folder, so it works without the internet.
- **Start clean:** open it once with `?reset` at the end of the address. That clears everything played on this computer, the 24 hours too. The note and How to play only show in a new game.
- To jump ahead, add one of these to the end of the address. They save nothing, so your own game stays as it is:
  - `?level=6` opens that level, 1 to 6.
  - `?win=3` shows the moment £10 replaces the £5, and `?win=6` the moment £30 replaces the £10.
  - `?lose=6` shows what somebody sees who has £10 and fails level 6.
  - `?lose=6&wait=20` shows the same with 20 seconds instead of 24 hours, so you can watch it open again.

  The popup does not open with these.

## Words to check

You gave the title of the note, its button, "How to play", "Major discounts" and the rules about the discounts. These lines are mine:

- The name, Mint Run. It is the same as in the 3D pitch.
- The rules on the note, as they are worded there.
- In the popup: "Clear the level to win the discount."
- On the title: "Eat every mint to clear the level. Levels 1, 3 and 6 win you a discount."
- On How to play: the line about the keys, and the three lines about the mints, the sweets and the kit.
- In the levels: "Clear it for £5", "Out of lives", "You've won £5", "You still have £10", and the other short lines like them.

## What to change, and where

| What | File |
| --- | --- |
| Amounts, the levels that win them, codes, the 24 hours, and the words in the popup, on the note and on How to play | `js/offer.js` |
| How hard each level is, its two mazes and its colours. `page` is the background | `js/mazes.js` |
| The background of the title, the note and How to play | `page` near the top of `js/stage.js` |

Another amount, such as 15%, is printed across the maze by itself. After changing a file, raise the number in `?v=2` everywhere in `index.html`, or people who played before may get a mix of old and new files.

## Still a sample

- **The codes MINT5, MINT10 and MINT30 are not real.** They do not exist in the shop, and the game says "Sample code, not live yet" above each one. When there are real ones, put them in `js/offer.js` and change `live: false` to `live: true`. Anybody can read that file on a website, so real codes need an end date and a limit on how often they can be used.
- **The 24 hours are only kept in the player's own browser.** Another phone, a private window, clearing the browser or changing the clock gets round them. To hold for real, players have to sign in, and the shop has to keep the time.
- **The shop has to keep to the same rule.** Do not let the three codes combine with each other, so nobody can use two on one order.
- The note at the start does not give the terms of the discount yet: which products it is for, from what order value, and until when. That has to be decided, and it belongs in the note.

## Where the look comes from

Five pins from the boards. From each one only the idea was taken, not its layout, letters or colours.

- Letters with a maze running through them: [MAZE poster](https://www.pinterest.com/pin/426505027183206203/) and [PRO GRA MME poster](https://www.pinterest.com/pin/1138847824555291616/)
- A maze in two flat colours: [pink and blue maze](https://www.pinterest.com/pin/849350810989880989/)
- Flat inks that change colour where they overlap: [overlapping 10](https://www.pinterest.com/pin/991073461724033541/)
- One number as big as the page: [red 702](https://www.pinterest.com/pin/715861303316114885/)

The ghost and the logo are the real ones from the brand files.

## Tested

In Chrome on Windows, at computer, tablet and phone sizes, with keys, touch and a gamepad, and with an automatic player on all six levels. Not on a real phone, a Mac, Safari or Firefox.
