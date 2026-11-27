// Screenshot staging: ?shot=title|play|kitchen|win|caught puts the game in
// a chosen, deterministic state so the screenshots are real renders of the
// game's own code. Normal play never passes a shot parameter.
// The staging drives the same update() the player drives, with scripted
// jumps, so the running shots show a genuine mid-run moment.
export function applyShot(game, mode) {
  if (!mode) return false;
  if (mode === 'title') {
    game.reset();
    return true;
  }
  if (mode === 'win') {
    game.start();
    game.teleportToLeg(4, 600);
    game.world.distanceM = 3000;
    game.score = 48230;
    game.corn = 41;
    game.nearMisses = 23;
    game.legsCleared = 5;
    game.endEscaped();
    return true;
  }
  if (mode === 'caught') {
    game.start();
    game.teleportToLeg(2, 40);
    game.score = 15210;
    game.corn = 12;
    game.nearMisses = 5;
    game.legsCleared = 2;
    game.hearts = 0;
    game.gap = 0;
    game.endCaught('He closed the gap. Dinner is served...');
    return true;
  }
  if (mode === 'play' || mode === 'kitchen') {
    game.start();
    if (mode === 'kitchen') game.teleportToLeg(3, 150);
    // Fast-forward a real run: step update() and jump whenever an obstacle
    // is close and the turkey is on the ground, slide for puddles.
    const steps = mode === 'kitchen' ? 240 : 420;
    for (let i = 0; i < steps; i++) {
      const t = game.turkey;
      const near = game.obstacles.items
        .filter((o) => !o.hit && o.x > t.x && o.x - t.x < 200)
        .sort((a, b) => a.x - b.x)[0];
      if (near && t.y >= 596 - 0.5 && !t.sliding) {
        if (near.dodge === 'slide') game.handleAction('slide');
        else game.handleAction('jump');
      }
      game.update(1 / 60);
      if (game.state !== 'playing') break;
    }
    if (mode === 'kitchen') {
      // Guarantee the kitchen's signature dangers are on screen.
      game.placeObstacle('oven', 760);
      game.placeObstacle('knife', 1020);
      game.placeObstacle('pumpkin', 560);
    } else {
      game.placeObstacle('fence', 980);
      game.placeObstacle('haybale', 1160);
    }
    game.render();
    return true;
  }
  return false;
}
