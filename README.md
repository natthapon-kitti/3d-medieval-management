# Alderhold · Kingdom Builder

Build a medieval settlement in a 3D browser game. Earn the Royal Charter by reaching 20 citizens, 150 gold and 85% happiness and surveying at least three landmarks.

Both modes need a WebGL-capable browser and access to jsDelivr to load Three.js 0.149.0. Multiplayer also needs Node.js on the computer running the server. The server uses built-in Node.js modules, so you can skip package installation.

## Play multiplayer on a local network

1. On one computer, open PowerShell in the project root, where [server.mjs](server.mjs) and [index.html](index.html) are located.
2. Start the server and leave the terminal open.

   ```powershell
   node .\server.mjs
   ```

3. Open [http://localhost:3000/play](http://localhost:3000/play) on that computer. The first browser to connect becomes the host.
4. Give the other players the **LAN link** printed in the terminal. They should open it on devices connected to the same local network. If several links appear, choose the one matching the host computer's Wi-Fi or Ethernet IPv4 address. You can find it with `ipconfig`.
5. Check the player count beside the day. The game starts paused. The host can press **Space** or click **1×** to start the clock.

To try co-op on one computer, open the play link in two tabs. In the second tab, open **Citizens** and add a farmer. Check that the farmer count also changes in the first tab.

### How the shared kingdom works

- Everyone builds, upgrades, assigns workers, surveys landmarks and manages the same supplies. Each player controls their own camera.
- The host's browser advances the simulation. Keep that tab visible while playing. Only the host can change the speed, pause or start a new kingdom. Opening a menu leaves the shared clock running.
- If the host disconnects, the next connected player takes over. If everyone leaves, the server keeps the last shared state until someone reconnects.
- **Stopping the server clears the multiplayer settlement.** Press **Ctrl+C** in the server terminal to stop it.

Each server runs one shared kingdom. Anyone who can reach the server can join without a password. Use it on a trusted local network.

### Connection help

- **Another device cannot join.** Use the printed LAN address on that device. `localhost` always refers to the device opening the link. Check that the server is still running and that the network and firewall allow connections to its port.
- **Port 3000 is busy.** Set a different port in PowerShell and use the new links printed on startup.

  ```powershell
  $env:PORT = '3001'
  node .\server.mjs
  ```

- **Three.js could not load.** Check that the browser can reach `cdn.jsdelivr.net`, then reload the page.

## Play single-player

Open the root [index.html](index.html) directly in your browser. On Windows, you can also run the following command from the project root.

```powershell
Start-Process .\index.html
```

The game saves locally in your browser after each change and at the end of each day. Reopen the same file in the same browser profile to resume. Solo saves are separate from the multiplayer session.

## Controls

| Action | Control |
| --- | --- |
| Orbit the camera | Drag with the left mouse button |
| Pan | Right-drag, Shift-drag, WASD or arrow keys |
| Zoom | Scroll or use the + and − buttons |
| Return home | Click the compass |
| Build | Choose a building, then click a highlighted plot |
| Inspect or upgrade | Click an existing building |
| Assign workers | Open **Citizens** and use + or − |
| Survey a landmark | Choose it in **Atlas**, click its banner, then select **Survey** |
| Pause or resume | Space (host only in multiplayer) |
| Cancel placement | Escape |
