# **App Name**: South Park City Clicker

## Core Features:

- Cityscape: Display a top-down view of a South Park-style town with roads and green areas.
- UI Panels: Show a counter for coins and a depletable, rechargeable energy bar in the top panel. Icon shortcuts to shop, quests, settings in the bottom panel.
- Coin Spawning: Randomly place pulsing coin sprites on the map every 3-5 seconds.
- Coin Collection: Subtract energy and add coins to the player's total upon clicking a coin. Animate the coin with a 'pop' effect showing the added amount.
- Building Placement: Enable players to buy and place buildings (house, hospital, school) on the map using collected coins. Each building appears with fade-in and bounce animations.
- Daily Quests: Create a daily quest system that rewards players for completing objectives (e.g., collect 20 coins, build 2 houses).
- Local Storage: Save the current game state locally on the user's device

## Style Guidelines:

- Primary color: Bright South-Park-esque yellow (#FFD700), capturing the show's playful nature. (The user's example of a gold coin gives the basic direction for the primary color)
- Background color: Very light desaturated yellow (#F5F5DC). It provides a subtle backdrop that keeps the focus on the interactive elements while maintaining a consistent aesthetic.
- Accent color: Analogous orange (#FFA500), used to highlight interactive elements and draw attention to calls to action.
- Font: 'Belleza' (sans-serif) for headlines and short chunks of text, and 'Alegreya' (serif) for body text.
- Use simple, bold icons with thick black outlines to match the South Park style. Examples include a coin icon for the coin counter, a lightning bolt for energy, a house for the building store, etc.
- Design a top-down perspective for the city layout, using a canvas element that scales to fit different screen sizes, ensuring compatibility with Telegram Web Apps and mobile devices.
- Use simple, cartoonish animations such as coin pulsing, 'pop' effects, and fade-in/bounce for buildings to enhance the interactive experience without complex effects.