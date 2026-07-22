# Animal King — Version 1

A browser-based 2D fighting game prototype built for GitHub Pages.

## Upload to GitHub Pages

1. Create a new GitHub repository.
2. Upload all files from this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select the `main` branch and `/root`.
6. Save. GitHub will provide the live Pages URL.

## Included

- Ancient jungle loading screen
- Main menu: Tournament, Practice, Settings, Credits
- Seven fighters
- Tournament character unlocking
- Custom pixel-art animal fighters
- Idle, walk, jump, crouch, block, hit, light, heavy, grab, and special poses
- Hit sparks, impact rings, damage numbers, hit-stop, flashes, and screen shake
- Player-vs-CPU combat
- High block by holding back
- Low block by holding down-back
- Health, meter, timer, K.O. flow
- Keyboard remapping
- Controller mapping through the browser Gamepad API
- Dynamic keyboard move-list symbols
- Touch controls
- Local save data

## Default Keyboard Controls

- A / D: Move
- W: Jump
- S: Crouch
- J: Light attack
- K: Heavy attack
- I: Special
- O: Grab
- Escape: Pause

This is the first playable foundation. Art, animation, balancing, stages, skins, and advanced move behavior can be upgraded in later versions.


## V2.1 Fix
- Corrected pixel-sprite scale expression.
- Removed structuredClone dependency for broader browser compatibility.
- Added a visible build badge and runtime error display.
