# HappyEaster — architecture

## Overview
```mermaid
flowchart LR
  GameApp --> MenuScreen
  GameApp --> GameScreen
  GameApp --> Res & Sfx & Save
  GameScreen -->|input, pose, contact| GameLogic
  GameLogic -->|state, events| GameScreen
  GameLogic --> Geom
  GameLogic --> GameConfig
  GameScreen <--> Box2D[(PhysicsSystem2D)]
  GameScreen --> BurstFx & Sfx & Save
  MenuScreen --> UiButton
  GameScreen --> UiButton & ViewFit
```

## Flows
### Boot
```mermaid
sequenceDiagram
  GameApp->>GameApp: onLoad configurePhysics, Sfx.attach, Save.load
  GameApp->>GameApp: fitView FIXED_HEIGHT hoặc FIXED_WIDTH
  GameApp->>Res: preload textures
  GameApp->>Sfx: preload audio
  GameApp->>MenuScreen: showMenu
  MenuScreen->>GameApp: startGame
```
### Một cú bắn
```mermaid
sequenceDiagram
  GameScreen->>GameLogic: pointerDown/Move/Up, step(dt)
  GameLogic-->>GameScreen: launch(vx, vy, serial)
  GameScreen->>Box2D: bật body, đặt vận tốc
  Box2D-->>GameScreen: pose, begin contact
  GameScreen->>GameLogic: setEggPose, notifyEggContact, step
  GameLogic-->>GameScreen: trúng: star, score+1, trứng mới sau 0.5 s
  GameLogic-->>GameScreen: trượt: gà/hoa nếu chạm đất, gameOver sau 0.5 s
```

## Data
| Thứ | Nơi |
|---|---|
| Save | localStorage `happyeaster.save` = `{best}` |
| Event GameLogic | launch, eggRemoved, eggSpawned, sfx, burst, chickSpawn, gameOver, popupOpen |
| Nhóm va chạm | static 2, egg 4, chick 8; chỉ static↔egg, static↔chick |

## External
Không có API, SDK, env var.
