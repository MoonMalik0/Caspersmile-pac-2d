# Mint Run, the flat 2D concept

A second concept for the pitch: a flat 2D maze game with the same discounts as the 3D one. The 3D pitch is in `game-crooked-town-pitch`, the full game in `game-crooked-town`. Neither has been changed, so the 3D pitch still gives new lives on every level and has no leaderboard.

## Read this before you show it

**Running out of lives closes the game on your computer too, for 24 hours.** Open it with `?reset` at the end of the address to start clean. That clears everything played on this computer: the lives, the wait, the levels and the score.

## The idea: the maze is the prize

The discount is printed right across the maze, as big as the screen. It starts dark and lights up piece by piece: every mint you eat makes the blocks beside it brighter, and with the last one they are fully lit. After the last mint of all, the lanes close and only the £5, £10 or £30 is left. Your ghost jumps on top of it, with the code beside it.

Levels 2, 4 and 5 win nothing, so they have a smile, a pair of aligners and the ghost instead of a number.

**The colours are dark on purpose.** Every level has a deep background of its own, with the lanes darker still, so the ghost, the mints and the sweets are the brightest things on the screen. Each discount keeps one colour all the way through, from the popup to the win: £5 is blue, £10 is lavender and £30 is white.

## How it goes

1. **Title**, with a still popup over it: **Major discounts**, with £30, £10 and £5 and the levels that win them. Play in the popup starts the game, the X closes it.
2. **The note.** What we're offering for free: Level 1 £5, Level 3 £10, Level 6 £30. Under it: "You keep the highest discount you win. Discounts can't be combined. You have 3 lives for all 6 levels. Lose them and you can carry on after 24 hours." Button: Agree.
3. **How to play.** The four arrow keys are the walls of a small maze, and the ghost runs round them when you press one. Button: Start game.
4. **Six levels.** Eat every mint and keep away from the sweets. An impression kit fills the lanes with putty, which holds the sweets still so you can pop them.
5. **Clear level 1, 3 or 6** and you win its amount.
6. **The leaderboard** opens from the title, after a level is cleared, and when the lives are gone.

Every maze comes in two shapes: a wide one for computers, and a tall one for phones held upright.

## Three lives for the whole game

- A life that is lost stays lost. Lose one on level 1 and you have two for all the levels after it.
- Nothing gives a life back: not clearing a level, leaving it, closing the page or playing an old level again.
- **Start again** begins a new game with the lives you have left. The game says so before you confirm.
- The lives are shown in the bar at the top, in the list of levels and on the title. On the last one the level starts with "Last life".

## Out of lives: 24 hours

- When the last life goes, the whole game closes for 24 hours. No level opens, also none that is already cleared. The time counts down on the title, in the list of levels, on the leaderboard and on the panel itself.
- **Starting again does not get round it.** Neither does loading the page again or opening a second tab.
- The player keeps the highest discount they have won, with its code, and can use it while they wait.
- After 24 hours all three lives come back, and the player carries on at the level where they were. The cleared levels stay cleared, and the £30 can still be won. The sweets on that level are 5% slower for each time the lives ran out on it, up to 20%.

## How hard that is

I let an automatic player play whole games, with three lives a day. It is not a person, so take this as a rough guide.

| | £5 on the first day | £10 on the first day | £30 |
| --- | --- | --- | --- |
| Hesitating player, computer maze (54 games) | 96% | 26% | never on the first day, half of them by day 5 |
| Hesitating player, phone maze (67 games) | 96% | 49% | never on the first day, half of them by day 4 |
| Quick player, computer maze (35 games) | 100% | 83% | never on the first day, half of them by day 2 |

So most people will probably leave with £5 or £10 on the first day and have to come back for the £30. To make it easier, raise `lives` in `js/offer.js`, or slow the sweets down in `js/mazes.js`.

## The leaderboard is a sample

- **The ten players and their points are made up**, and the screen says "Sample players, not live yet". Only the row called YOU is real.
- Every player is a ghost in a lane of the maze. The more points, the further it has run. On a phone the lanes stand upright and the ghosts climb.
- Your points are your best score on every level, added up. A try that failed counts as well. Starting a new game does not lower them.
- If you are below the players that fit on the screen, your row comes last, with your real place.

## The popup with the major discounts

- It opens every time the title screen opens, and stays until the player presses Play, the X or Escape. Pressing beside it does nothing. It does not open while the player waits for new lives, or once there is nothing better left to win.
- Nothing in it moves. The game draws it from the amounts in `js/offer.js`, so it is always right when an amount changes.
- To leave it out, set `show: false` under `popup` in `js/offer.js`.

## Only the highest prize counts

The prizes do not add up. £5 and then £10 makes £10, not £15.

- **A new prize replaces the one before.** The game says "It replaces your £5", and the £5 code is gone. There is never more than one code on screen.
- **Running out of lives takes nothing away.** Whoever has £10 and fails level 6 sees "You still have £10", with that code.
- **Starting a new game does.** The discount goes with the old game, and the game says so first.

## To show one moment

Open `index.html` with a double-click. Everything is in this folder, so it works without the internet. The note and How to play only show in a new game.

To jump ahead, add one of these to the end of the address. They save nothing, so your own game stays as it is:

- `?level=6` opens that level, 1 to 6. `?level=4&lives=2` opens it with two lives.
- `?win=3` shows the moment £10 replaces the £5, and `?win=6` the moment £30 replaces the £10.
- `?lose=6` shows what somebody sees who has £10 and loses their last life on level 6.
- `?lose=6&wait=20` shows the same with 20 seconds instead of 24 hours, so you can watch the lives come back.
- `?leaderboard` shows the leaderboard with a score in it.

The popup does not open with these. Before the game goes live they have to come out, and so does `?reset`.

## Words to check

You gave the title of the note, its button, "How to play", "Major discounts" and the rules about the discounts, the lives and the 24 hours. These lines are mine:

- The name, Mint Run. It is the same as in the 3D pitch.
- The rules on the note, as they are worded there.
- In the popup: "Clear the level to win the discount."
- On the title: "Eat every mint to clear the level. Levels 1, 3 and 6 win you a discount."
- On How to play: the line about the keys, and the three lines about the mints, the sweets and the kit.
- About the lives: "Last life", "Out of lives", "Carry on at level 4 in", "Play again in", "Back in", "Your lives are back", "Your 2 lives have to last for the rest of the game", and the question before starting again.
- On the leaderboard: "Sample players, not live yet", "Your best score on every level, added up", and "You're 9th on the leaderboard".
- In the levels: "Clear it for £5", "You've won £5", "You still have £10", and the other short lines like them.

## What to change, and where

| What | File |
| --- | --- |
| Amounts, the levels that win them, codes, how many lives, the 24 hours, the players on the leaderboard, and the words in the popup, on the note and on How to play | `js/offer.js` |
| How hard each level is, its two mazes and its colours. `page` is the background | `js/mazes.js` |
| The background of the title, the note and How to play | `page` near the top of `js/stage.js` |
| How many lives somebody has left, and until when they wait. This is the part a server takes over | `CS.makeRegister` at the top of `js/prizes.js` |

Another amount, such as 15%, is printed across the maze by itself. After changing a file, raise the number in `?v=3` everywhere in `index.html`, or people who played before may get a mix of old and new files.

## Still a sample

- **The codes MINT5, MINT10 and MINT30 are not real.** They do not exist in the shop, and the game says "Sample code, not live yet" above each one. When there are real ones, put them in `js/offer.js` and change `live: false` to `live: true`. Anybody can read that file on a website, so real codes need an end date and a limit on how often they can be used.
- **The lives and the 24 hours are only kept in the player's own browser.** No IP address is read or saved. Another browser, another phone, a private window, clearing the browser or changing the clock gets round them.
- **To hold for real, a server has to keep them.** It can go by the IP address, but that alone is not enough: everybody in one home, office or phone network can share an address, so one player would lock out the others, and a phone gets a new one when it changes from wifi to mobile data. Signing in with an email address or a phone number, with the IP address as a second check, works better. An IP address can count as personal data in the UK, so the privacy notice has to mention it.
- **A real leaderboard needs that server too.** It has to check the scores, because a score sent from a browser can be faked, and the names, because players can type anything.
- **The shop has to keep to the same rule.** Do not let the three codes combine with each other, so nobody can use two on one order.
- The note at the start does not give the terms of the discount yet: which products it is for, from what order value, and until when. That has to be decided, and it belongs in the note.

## Where the look comes from

Five pins from the boards. From each one only the idea was taken, not its layout, letters or colours.

- Letters with a maze running through them: [MAZE poster](https://www.pinterest.com/pin/426505027183206203/) and [PRO GRA MME poster](https://www.pinterest.com/pin/1138847824555291616/)
- A maze in two flat colours: [pink and blue maze](https://www.pinterest.com/pin/849350810989880989/)
- Flat inks that change colour where they overlap: [overlapping 10](https://www.pinterest.com/pin/991073461724033541/)
- One number as big as the page: [red 702](https://www.pinterest.com/pin/715861303316114885/)

The leaderboard has no pin of its own. It follows the look of the mazes.

The ghost and the logo are the real ones from the brand files.

## Tested

In Chrome on Windows, at computer, tablet and phone sizes, with keys, touch and a gamepad, and with an automatic player on all six levels. Not on a real phone, a Mac, Safari or Firefox.
