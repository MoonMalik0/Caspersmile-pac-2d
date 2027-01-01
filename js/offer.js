/* What the game gives away, and the words around it.

   THIS IS THE ONLY FILE TO CHANGE for the amounts, the levels that win them, the codes, the lives, the leaderboard, and the words before the game starts.

   ONLY THE HIGHEST PRIZE COUNTS. They do not add up: winning £10 replaces the £5, and winning £30 replaces the £10. Whoever runs out of
   lives on the way to the £30 still has the £10. The game shows one code at a time, the highest.

   THREE LIVES FOR THE WHOLE GAME. A life that is lost stays lost on every level after it. When they are all gone, the game is closed for 24 hours,
   also for whoever starts again from level 1. Then all three come back and the player carries on where they were.

   THE CODES BELOW ARE SAMPLES FOR THE PITCH. They do not exist in the shop, so they take nothing off at the checkout.
   While  live  is false the game says so above every code. Once real codes have been made, change  live: false  to  live: true
   and the prize screen gets a button that uses the code in the shop.

   Anybody can open this file on a website and read it. So real codes need an end date and a limit on how often they can be used. */
window.CS = window.CS || {};
CS.OFFER = {
  live: false,
  home: 'https://caspersmile.uk',

  /* lives: how many there are for all the levels together. wait: how many hours until they come back once they are all gone */
  lives: 3, wait: 24,

  /* level: 1 to 6, lowest first, and each prize worth more than the one before. amount: printed right across the maze of that level, so keep it short: £5, £30, 15% */
  prizes: [
    { level: 1, amount: '£5', code: 'MINT5' },
    { level: 3, amount: '£10', code: 'MINT10' },
    { level: 6, amount: '£30', code: 'MINT30' }
  ],

  /* the still popup on the opening screen. It shows the three highest amounts from the list above. show: false leaves the popup out */
  popup: { show: true, title: 'Major discounts', line: 'Clear the level to win the discount.', button: 'Play' },

  /* the note before the game starts. rule: one line each. If you change  lives  or  wait  above, change it here too */
  note: { title: 'What we’re offering for free', rule: ['You keep the highest discount you win.', 'Discounts can’t be combined.', 'You have 3 lives for all 6 levels. Lose them and you can carry on after 24 hours.'], button: 'Agree' },

  /* the screen after it. keys: on a computer. thumbs: on a phone */
  how: {
    title: 'How to play', keys: 'Press the arrow keys to move.', thumbs: 'Swipe the way you want to go.',
    mint: 'Eat every mint to clear the level.', sweet: 'Keep away from the sweets.', kit: 'Pick up an impression kit and its putty holds the sweets still, so you can pop them.', button: 'Start game'
  },

  /* the leaderboard. THE PLAYERS AND THEIR POINTS ARE MADE UP, to show what it will look like, and  sample  says so on the screen. Only the player's own row is real. you: the name in it.
     Keep the names to three letters, as in an arcade game: on a phone there is no room for more */
  board: {
    title: 'Leaderboard', sample: 'Sample players, not live yet', line: 'Your best score on every level, added up.', you: 'YOU',
    players: [['AMY', 32450], ['JAX', 29880], ['ZOE', 27310], ['LEO', 24960], ['MIA', 21740], ['SAM', 18220], ['EVA', 14590], ['MAX', 10830], ['IVY', 7460], ['KAI', 4120]]
  }
};
