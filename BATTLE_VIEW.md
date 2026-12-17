# Alderhold — Battle view
**Design and implementation proposal · ศึกชิงบัลลังก์ · First release**

## 1. Confirmed requirements and assumptions

**Confirmed.** When the player attacks or their kingdom comes under attack, show a close-up 3D battle with clearly identified sides and live HP, attack and defense for each. Return to kingdom management with an understandable result. Keep all player-facing text in Thai.

**Already in Alderhold.** The browser client renders a procedural Three.js village. The online War Table (โต๊ะสงคราม) supports 2–6 kingdoms. The server owns the clock, armies, resources and results. A raid (ปล้น) takes 60 game seconds to arrive and a siege (ล้อมเมือง) takes 90. Severe weather adds 15. After arrival, the defender has 15 game seconds to prepare. The server then compares strength once, with ties favoring the defender. The six-minute mode runs at 5× speed. Formation HP does not exist yet.

**Assumptions for this proposal.** All new mechanics, values and timings below are recommendations for testing. Start with every online raid and siege, including allied troops stationed at the gate. Keep territorial claims in the existing multi-party contest system until it can represent more than two sides fairly. Scouting, trading and wolf attacks keep their current presentation. Single-player remains unchanged.

## 2. Feature goal and player experience

Within one glance, players should know **which formation is theirs, what is at risk and why the line is moving**. A player who sent spearmen and archers should see the archers fire from behind the line. A defender who reinforced a gate should see attacks do less damage and be able to inspect the wall bonus.

Keep command at formation level. The player chooses forces, prepares defenses and can withdraw an expedition. Soldiers fight automatically. Watching, minimizing or losing the connection must produce the same result.

## 3. Battle flow

| Stage | Information and choices |
|---|---|
| Dispatch | Keep the War Table's target, force selection, war declaration, protection and supply checks. Show arrival time, selected units and the player's estimated strength. Hide unscouted enemy values until contact. A rejected order stays on the selection screen with a reason. |
| Incoming warning | As soon as the server accepts an order, alert the defender with the attacker, raid or siege, destination and countdown. Offer **เตรียมป้องกัน** (prepare defense). The attacker may recall. The defender may recruit militia, keep troops home, improve walls or request allied aid. |
| Arrival | Automatically open the gate view for both principals on the first confirmed arrival update. Save each player's camera, selection, open panel and unsent draft. Show **เตรียมรบ** and the existing 15-game-second countdown. Give the defender shortcuts to recruit or reinforce. Include only aid that has arrived by the deadline. |
| Clash | Lock the rosters and modifiers, then resolve up to six simultaneous exchanges. Show the next impact countdown, both formations and the last damage. Allow **ย่อหน้าศึก** (minimize) at any time. The kingdom clock continues. A persistent badge reopens the same fight. |
| Result | Show **ชนะ**, **พ่ายแพ้**, **ถอนทัพ** or **ยุติการรบ**, the deciding event, surviving HP, actual troop losses, loot, wall or happiness changes, protection and Crown Points awarded. Omit irrelevant rows. Copy the result to the Chronicle (พงศาวดาร). |
| Return | **กลับเมือง** restores the saved view and current kingdom data. Revalidate the selected plot and draft against current resources. Never submit an interrupted action automatically. A minimized fight posts a result alert without reopening the scene. |

If another fight begins while the player is watching one, open its live status badge and sound one warning. Keep the current camera. Let the player switch battles by destination and urgency. Track each result separately.

## 4. Camera and battle presentation

- **One compact stage.** Reuse the keep, gate, palisade, banners, weather and ground materials. Frame a short approach road outside the gate. Keep the gate behind the defending formation. A separate stage avoids disclosing the defender's unsurveyed settlement.
- **Stable orientation.** Begin with a three-quarter view about 30° above the road. The local line starts on screen left and the opponent on the right. Mirror the starting camera for the other player. Keep the camera on its side of the action axis so the two forces never swap sides.
- **Follow the contact line.** Ease toward the midpoint of the front ranks over about 0.8 seconds, keeping both standards and the gate in frame. Pull back for a rout. Fade intervening trees or roof sections. Allow bounded drag and zoom, with a reset button. Use a static wide shot for reduced motion.
- **Readable action.** Pool up to 12 representative figures per side. Use spear thrusts, bow volleys, shield reactions and retreat poses. Sync impacts to confirmed exchanges. A stagger represents pressure, not a counted casualty. Keep actual loss numbers for settlement.
- **Cues.** Use matching banners and ground markers, solid shields for friendly troops and crossed blades for opponents. Give allied reinforcements a smaller linked banner. One horn signals contact, one short impact marks each exchange, and a falling standard signals defeat. Respect mute and duplicate every important cue visually.

## 5. Battle HUD

Use two opaque charcoal panels with brass trim above the action, matching Alderhold's existing interface. Preserve heraldic colors but never use color alone to identify sides. The following example is from the defender's screen.

| Left · local | Center | Right · opposing |
|---|---|---|
| **ฝ่ายเรา · ผู้ป้องกัน** | **ปล้น** | **ฝ่ายตรงข้าม · ผู้บุก** |
| ป้อมเหนือ | รอบ 2 / 6 | ผาแดง |
| พลังชีวิต **12 / 18** | ปะทะใน 00:10 | พลังชีวิต **16 / 18** |
| โจมตี **4** · ป้องกัน **2** | | โจมตี **8** · ป้องกัน **2** |

**All six current values remain visible during combat.** Both maximum HP values stay beside current HP. A labeled bar shows the remaining fraction. Each confirmed exchange updates both numbers together, then eases the bars over 250 ms. Show damage beside the affected bar and a single explanation below the action, such as **กำแพงช่วยลดความเสียหาย** when a wall actually prevented damage.

Tap a panel to see the contributing units, terrain and modifiers. Keep action buttons below the fighting. On tablets, move the round timer to a separate row, shorten long kingdom names and retain the side labels, role and all numbers. Closing a detail panel or minimizing the scene never withdraws troops.

## 6. Combat resolution

**Recommended first balance model.** HP represents formation cohesion. Zero means the line breaks, so survivors can return under the existing casualty rules. HP does not directly subtract citizens.

At the end of preparation, the server records the following for each side.

| Value | Calculation |
|---|---|
| Maximum and starting HP | 12 + 3 per militia member, spearman or archer. Count stationed allied fighters on defense. Each home guard counts as one defender. Scouts add no combat stats. Use the empty-force rule in section 9 before adding the base 12. |
| Attack | Reuse the current server strength calculation for each participating contingent, including spear and archer pairing, weather, happiness and food/water modifiers. Add the contingent totals. Guards add defense only. An unarmed line has attack 0. |
| Defense | 1 per spearman on either side. At home add 2 per guard, 3 per wall level and the existing gate bonus of 2 against raids or 5 against sieges. Apply each bonus once. |

**Timing.** Resolve an exchange every 10 game seconds after preparation. Six exchanges take at most 60 game seconds, or 12 real seconds at 5×. Both strikes use the same pre-exchange state. Attack and defense remain fixed through the fight. Lock assigned combatants against reassignment, duplicate dispatch and other losses until settlement. Later reinforcements remain available for the next fight.

**Damage.** An attack of zero deals zero. Otherwise subtract the target's defense from attack, divide by two, round up and apply a minimum of 1. Subtract both damage amounts simultaneously and clamp HP at zero.

**Worked example.** At normal morale with supplies, two attacking spearmen have 18 HP, 8 attack and 2 defense. Two defending militia at an unfortified raid gate have 18 HP, 4 attack and 2 defense. The attackers deal 3 each exchange and receive 1. After two exchanges the defender has 12 HP and the attacker 16, as shown above. After six the defender breaks at 0 and the attacker holds 12.

**Outcome.** A broken side loses. If both break together, the defender holds. At the round limit, compare the fraction of starting HP remaining before display rounding. Exact ties favor the defender. Settle once through the existing loss, loot, siege protection and scoring rules. Preserve the limit of two qualifying battle awards of 3 Crown Points per season. Do not award additional points for rounds.

**Withdrawal.** Before lock, recall returns the force under the current rule. During combat, the attacker may confirm withdrawal before the next exchange. Resolve it as a defender victory with normal losing-side troop losses, no loot, no wall damage and no battle points. Show this cost before confirmation. Defenders cannot abandon the keep. Server deadlines take priority over late commands.

## 7. Implementation plan

| Order | Work and dependency | Deliverable |
|---|---|---|
| 1 | Record existing raid and siege outcomes in tests. Agree on the force-lock boundary and the stat examples above. | Balance fixtures for the new damage rules and regression checks for existing rewards. |
| 2 | In `worker/match.js`, extend an attack order with a battle ID, preparation deadline, locked contingents, stats, round, next deadline and terminal result. Integrate with `advance`, `resolve` and `snapshot`. | Server can progress through missed deadlines and settle exactly once, including after a reconnect. |
| 3 | In `client.js`, consume participant-specific updates. Add the incoming alert, battle switcher, minimize, reconnect and return flow. Keep the existing synchronization method initially. | Two clients display identical outcomes from opposite perspectives without disclosing private kingdom inventories. |
| 4 | In `game.html`, create the reusable gate stage and camera with existing Three.js geometry. Add Thai HUD elements and responsive styles in `online.css`. | First playable raid with visible formations, synchronized damage and a working return to town. |
| 5 | Add siege dressing, allied formations, withdrawal, animation and audio. Test with the six-seat lobby and both clock speeds. | Complete city battle feature, ready for balance testing. |

**First playable milestone.** Two browser sessions, one declared war and one raid at an unfortified gate. Use the worked example, a fixed camera, simple spear and militia poses, full Thai HUD, result and restored management view. Prove the server result before investing in camera movement or animation variety.

**Main implementation risk.** The current client requests updates roughly every 1.7 seconds. At 5×, exchanges are only two real seconds apart. Include the latest confirmed round number and a bounded history of all six exchanges. When updates arrive late, jump to current HP and summarize missed hits. Never delay server time to finish an animation.

## 8. Acceptance criteria

1. In two sessions, a valid raid and a valid siege each alert the defender during travel and automatically open the gate view for both sides at contact. A rejected order never opens it.
2. Each player sees their own banner on the left, correct attacker or defender role, and the other kingdom on the right. Both standards remain visible during normal camera motion and after reset.
3. At 1280×720 and 1024×768, both current/max HP displays, both attack values and both defense values fit without overlap. Side and role remain identifiable in grayscale.
4. The worked example displays the six correct starting values, the stated round-two HP and a final 12–0 attacker victory on both clients. Neither HP bar moves before a confirmed hit.
5. Adding one wall level increases gate defense by exactly 3. A stationed reinforcement contributes once. A late reinforcement does not change a locked round.
6. A 5× match with a skipped update converges to the server's latest round. Reloading during combat restores the correct fight. Repeating the final response never duplicates loot, losses, protection or points.
7. Test one attacker withdrawal, one truce and one simultaneous knockout. Each yields the result specified in sections 6 and 9.
8. Minimize, switch to another fight and return. The original camera, valid selection and panel are restored, the economy has continued, and no queued draft executes without confirmation.

## 9. Edge cases and handling

| Case | Required behavior |
|---|---|
| No available attackers | Disable dispatch and explain whether troops are absent, already deployed or scouts only. Recheck on the server. If the attacking force disappears before contact, cancel the assault. |
| No defending troops | Keep the preparation window. Count guards and eligible allied fighters. If no defenders remain at lock, show an unopposed breach with 0 defensive HP and settle once. Empty walls cannot attack. |
| One or both sides reach 0 | Stop before another strike. One broken line loses. If both break on the same exchange, the gate holds. |
| Connection loss, page refresh or graphics failure | Server time continues. Restore the current stage or final report from the next snapshot. If 3D fails, keep a text battle panel with all six values and withdrawal controls. |
| Truce, alliance or match end interrupts the fight | If already settled, retain the outcome. Otherwise cancel the unresolved assault, release troops and apply no new battle effects. Previously spent march supplies stay spent. At match end, the final standings take precedence. |
| Simultaneous commands or repeated events | Use the server clock and battle ID. Process each deadline once before later commands. An expired recall or stale result cannot reopen or settle the same fight. |
