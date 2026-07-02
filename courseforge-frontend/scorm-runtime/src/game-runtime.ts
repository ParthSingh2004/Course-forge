const DEFAULT_AVATAR_SVG = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="10" y="10" width="80" height="80" rx="15" fill="#6366f1" /><circle cx="35" cy="40" r="10" fill="white" /><circle cx="65" cy="40" r="10" fill="white" /><circle cx="35" cy="40" r="4" fill="#1e1b4b" /><circle cx="65" cy="40" r="4" fill="#1e1b4b" /><rect x="35" y="65" width="30" height="8" rx="4" fill="white" /><rect x="20" y="20" width="8" height="8" fill="#818cf8" /><rect x="72" y="20" width="8" height="8" fill="#818cf8" /></svg>');

const DEFAULT_BACKGROUND_SVG = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b" /><stop offset="100%" stop-color="#4f46e5" /></linearGradient></defs><rect width="320" height="180" fill="url(#bg)" /><circle cx="260" cy="50" r="15" fill="#ffedd5" opacity="0.9" /><path d="M 0 180 L 80 100 L 160 150 L 240 90 L 320 180 Z" fill="#4338ca" opacity="0.7" /><path d="M 0 180 L 120 120 L 200 160 L 280 110 L 320 180 Z" fill="#3730a3" opacity="0.9" /></svg>');

const DEFAULT_BOX_SVG = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="5" y="5" width="90" height="90" rx="10" fill="#fbbf24" stroke="#d97706" stroke-width="6" /><text x="50" y="70" font-family="sans-serif" font-size="62" font-weight="bold" fill="#d97706" text-anchor="middle">?</text></svg>');

export function initKaboomGame(
  comp: any,
  canvasId: string,
  overlay: HTMLDivElement,
  onMinimizeToggle: () => boolean,
  onSubmitScore: (score: number) => void
) {
  function loadKaboomAndRun() {
    if ((window as any).kaboom) {
      runGame();
    } else {
      const s = document.createElement("script");
      s.src = "https://unpkg.com/kaboom@3000.1.17/dist/kaboom.js";
      s.onload = runGame;
      s.onerror = () => {
        const canvasEl = document.getElementById(canvasId);
        if (canvasEl && canvasEl.parentElement) {
          const errMsg = document.createElement("div");
          errMsg.style.cssText = "color:#ef4444;padding:40px 20px;text-align:center;font-family:system-ui,sans-serif;background:#0f172a;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;";
          errMsg.innerHTML = "<div style='font-size:24px;margin-bottom:8px;'>🎮</div><strong>Failed to load game engine (Kaboom.js).</strong><span style='font-size:13px;color:#94a3b8;margin-top:8px;'>Ensure you are online or check your connection to unpkg.com.</span>";
          canvasEl.style.display = "none";
          canvasEl.parentElement.appendChild(errMsg);
        }
      };
      document.head.appendChild(s);
    }
  }

  function runGame() {
    const canvasEl = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvasEl) return;

    const k = (window as any).kaboom({
      canvas: canvasEl,
      width: 800,
      height: 450,
      letterbox: true,
      background: [ 15, 23, 42 ],
      global: false,
    });

    k.loadSprite("avatar", comp.avatar || DEFAULT_AVATAR_SVG);
    k.loadSprite("background", comp.gameBackground || DEFAULT_BACKGROUND_SVG);
    k.loadSprite("boxIcon", comp.boxIcon || DEFAULT_BOX_SVG);

    k.scene("main", () => {
      k.setGravity(1200);

      k.add([
        k.sprite("background", { width: 800, height: 450 }),
        k.pos(0, 0),
        k.fixed(),
      ]);

      const questions = comp.questions || [];
      let nextX = 0;

      // Starting ground
      k.add([
        k.rect(600, 40),
        k.pos(0, 400),
        k.color(71, 85, 105),
        k.area(),
        k.body({ isStatic: true }),
        "ground"
      ]);

      nextX = 600;

      const checkpoints = [{ x: 100, y: 300 }];

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q) continue;

        if (i === 0) {
          // First question zone has a double-lake gap with a mystery box island in the middle
          // Left part of ground
          k.add([
            k.rect(380, 40),
            k.pos(nextX, 400),
            k.color(71, 85, 105),
            k.area(),
            k.body({ isStatic: true }),
            "ground"
          ]);

          // The First Lake (Water Hazard)
          k.add([
            k.rect(70, 20),
            k.pos(nextX + 380, 420),
            k.color(56, 189, 248), // Water blue
            k.area(),
            "danger", // falling in kills/respawns the player
          ]);

          // Middle Island
          k.add([
            k.rect(60, 40),
            k.pos(nextX + 450, 400),
            k.color(71, 85, 105),
            k.area(),
            k.body({ isStatic: true }),
            "ground"
          ]);

          // The Second Lake (Water Hazard)
          k.add([
            k.rect(70, 20),
            k.pos(nextX + 510, 420),
            k.color(56, 189, 248), // Water blue
            k.area(),
            "danger", // falling in kills/respawns the player
          ]);

          // Right part of ground
          k.add([
            k.rect(20, 40),
            k.pos(nextX + 580, 400),
            k.color(71, 85, 105),
            k.area(),
            k.body({ isStatic: true }),
            "ground"
          ]);

          // Single Mystery Box floating over the island
          k.add([
            k.sprite("boxIcon", { width: 35, height: 35 }),
            k.pos(nextX + 480, 280),
            k.color(217, 70, 239), // Purple/Magenta pulsing tint
            k.area(),
            k.body({ isStatic: true }),
            k.anchor("center"),
            "mystery-box"
          ]);
        } else {
          // Continuous flat ground for other zones
          k.add([
            k.rect(600, 40),
            k.pos(nextX, 400),
            k.color(71, 85, 105),
            k.area(),
            k.body({ isStatic: true }),
            "ground"
          ]);
        }

        checkpoints.push({ x: nextX + 250, y: 300 });

        // Question Text in the sky above this platform
        k.add([
          k.text(`Q${i + 1}: ${q.question || ""}`, {
            size: 16,
            width: 480,
          }),
          k.pos(nextX + 350, 150),
          k.anchor("center"),
          k.color(251, 191, 36),
          "question-text",
          { qIndex: i }
        ]);

        // Generate Floating Blocks (Head Hitters) for options
        const options = q.options || [];
        const optCount = options.length;
        const platformWidth = i === 0 ? 200 : 260;
        const startXOffset = i === 0 ? 160 : 220;
        const step = platformWidth / (optCount + 1);

        for (let oIdx = 0; oIdx < optCount; oIdx++) {
          const optX = nextX + startXOffset + step * (oIdx + 1);
          const optY = 260; // Height of the floating blocks

          // Option Block (Sprite, behaves like a Mario block)
          k.add([
            k.sprite("boxIcon", { width: 40, height: 40 }),
            k.pos(optX, optY),
            k.color(255, 255, 255), // Tintable white
            k.area(),
            k.body({ isStatic: true }),
            k.anchor("center"),
            "option-block",
            {
              qIndex: i,
              optionIndex: oIdx,
              isCorrect: oIdx === (q.correctAnswer || 0),
              originalY: optY,  // stored for wobble animation
            }
          ]);

          // Option Label above the block
          k.add([
            k.text(options[oIdx] || "", {
              size: 9,
              width: 80,
            }),
            k.pos(optX, optY - 28),
            k.anchor("center"),
            k.color(255, 255, 255),
            "option-label",
            { qIndex: i }
          ]);
        }

        nextX += 600;
      }

      // Final platform (flat ground)
      k.add([
        k.rect(300, 40),
        k.pos(nextX, 400),
        k.color(71, 85, 105),
        k.area(),
        k.body({ isStatic: true }),
        "ground"
      ]);

      // Final Gate right before finish portal
      k.add([
        k.rect(30, 400),
        k.pos(nextX + 100, 0),
        k.color(245, 158, 11),
        k.area(),
        k.body({ isStatic: true }),
        "final-gate"
      ]);

      // Finish portal
      k.add([
        k.rect(40, 80),
        k.pos(nextX + 200, 320),
        k.color(16, 185, 129),
        k.area(),
        "finish"
      ]);

      const player = k.add([
        k.sprite("avatar", { width: 40, height: 40 }),
        k.pos(100, 300),
        k.area(),
        k.body(),
        "player"
      ]);

      let score = 0;
      let comboCount = 0;      // consecutive correct answers
      let correctAnswers = 0;  // total correct (for star rating)
      const timeLimit = comp.timer ? Number(comp.timer) : 0;
      let timeLeft = timeLimit;

      // Powerups state
      let jumpForce = 500;
      let hasXray = false;
      let hasExtraLife = false;

      const scoreLabel = k.add([
        k.text(timeLimit > 0 ? `SCORE: 0  |  TIME: ${timeLimit}` : "SCORE: 0", { size: 16 }),
        k.pos(20, 20),
        k.anchor("topleft"),
        k.color(251, 191, 36), // Gold
        k.fixed(),
      ]);

      // Combo label — top-right corner
      const comboLabel = k.add([
        k.text("", { size: 18 }),
        k.pos(780, 20),
        k.anchor("topright"),
        k.color(255, 140, 0), // Orange
        k.fixed(),
      ]);

      const updateHUD = () => {
        let textStr = `SCORE: ${score}`;
        if (timeLimit > 0) {
          textStr += `  |  TIME: ${Math.ceil(timeLeft)}`;
        }
        if (hasExtraLife) {
          textStr += "  |  ❤️ EXTRA LIFE";
        }
        scoreLabel.text = textStr;
        comboLabel.text = comboCount >= 2 ? `🔥 COMBO x${comboCount}` : "";
      };

      let isProcessingHit = false;
      let playerSpeed = 220;

      k.onKeyDown("left", () => { if (!isProcessingHit) player.move(-playerSpeed, 0); });
      k.onKeyDown("right", () => { if (!isProcessingHit) player.move(playerSpeed, 0); });
      k.onKeyDown("a", () => { if (!isProcessingHit) player.move(-playerSpeed, 0); });
      k.onKeyDown("d", () => { if (!isProcessingHit) player.move(playerSpeed, 0); });

      const tryJump = () => {
        if (isProcessingHit) return;
        if (player.isGrounded()) {
          player.jump(jumpForce);
        }
      };
      k.onKeyPress("space", tryJump);
      k.onKeyPress("w", tryJump);
      k.onKeyPress("up", tryJump);

      let currentCheckpointIdx = 0;

      k.onUpdate(() => {
        k.camPos(Math.max(400, player.pos.x + 100), 225);
        if (player.pos.y > 550) {
          respawnPlayer();
        }

        // Timer countdown
        if (timeLimit > 0 && !isProcessingHit) {
          timeLeft -= k.dt();
          if (timeLeft <= 0) {
            timeLeft = 0;
            updateHUD();
            handleTimeUp();
          } else {
            updateHUD();
          }
        }
      });

      // Pulse and bounce mystery boxes slightly
      k.onUpdate("mystery-box", (box: any) => {
        box.scale = k.vec2(1 + Math.sin(k.time() * 8) * 0.1);
      });

      // Wobble option blocks as the player approaches (within 130px)
      k.onUpdate("option-block", (block: any) => {
        const dist = Math.abs(player.pos.x - block.pos.x);
        if (dist < 130) {
          // Each block wobbles with a slight phase offset so they don't move in unison
          block.pos.y = block.originalY + Math.sin(k.time() * 9 + block.optionIndex * 0.9) * 5;
        } else {
          block.pos.y = block.originalY;
        }
      });

      function highlightXrayBlock() {
        if (!hasXray) return;
        k.get("option-block").forEach((b: any) => {
          if (b.qIndex === currentCheckpointIdx && b.isCorrect) {
            b.color = k.rgb(34, 211, 238); // Cyan
          }
        });
      }

      function respawnPlayer() {
        const cp = checkpoints[currentCheckpointIdx];
        player.pos = k.vec2(cp.x, cp.y);
        player.vel = k.vec2(0, 0);
        
        // Reset powerups and combo streak on death
        jumpForce = 500;
        hasXray = false;
        hasExtraLife = false;
        playerSpeed = 220;
        comboCount = 0;

        // Reset correct block colors in case X-Ray was active
        k.get("option-block").forEach((b: any) => {
          if (b.qIndex === currentCheckpointIdx) {
            b.color = k.rgb(255, 255, 255);
          }
        });

        if (timeLimit > 0) {
          timeLeft = timeLimit;
        }
        updateHUD();
      }

      function handleTimeUp() {
        isProcessingHit = true;
        player.vel = k.vec2(0, 0);

        const feedback = k.add([
          k.text("TIME'S UP!", { size: 14 }),
          k.pos(player.pos.x + 20, player.pos.y - 20),
          k.color(239, 68, 68), // Red
          k.anchor("center"),
        ]);
        feedback.onUpdate(() => {
          feedback.pos.y -= 60 * k.dt();
        });

        k.wait(1.5, () => {
          k.destroy(feedback);
          respawnPlayer();
          isProcessingHit = false;
        });
      }

      player.onCollide("danger", () => {
        respawnPlayer();
      });

      player.onCollide("option-block", (block: any) => {
        if (block.qIndex !== currentCheckpointIdx) return;
        if (isProcessingHit) return;

        // Detect head-hit from below
        if (player.pos.y > block.pos.y + 5) {
          isProcessingHit = true;
          player.vel.x = 0; // stop horizontal momentum

          if (block.isCorrect) {
            block.color = k.rgb(16, 185, 129); // Turn green
            comboCount++;
            correctAnswers++;
            score += comboCount; // combo multiplier: 1pt, 2pt, 3pt…
            updateHUD();

            // Combo streak popup (only shows from x2 onwards)
            if (comboCount >= 2) {
              const comboPopup = k.add([
                k.text(`COMBO x${comboCount}! +${comboCount}pts`, { size: 16 }),
                k.pos(player.pos.x, player.pos.y - 65),
                k.color(255, 140, 0),
                k.anchor("center"),
              ]);
              comboPopup.onUpdate(() => { comboPopup.pos.y -= 55 * k.dt(); });
              k.wait(1.5, () => k.destroy(comboPopup));
            }

            playerSpeed = Math.min(440, playerSpeed * 1.25);
            const speedFeedback = k.add([
              k.text("Speed Up! (+25%)", { size: 10 }),
              k.pos(player.pos.x + 20, player.pos.y - 40),
              k.color(251, 191, 36), // Gold
              k.anchor("center"),
            ]);
            speedFeedback.onUpdate(() => {
              speedFeedback.pos.y -= 50 * k.dt();
            });
            k.wait(1.5, () => {
              k.destroy(speedFeedback);
            });

            // Gold coin pop-up animation
            const coin = k.add([
              k.circle(8),
              k.pos(block.pos.x, block.pos.y - 20),
              k.color(251, 191, 36), // Gold
              k.scale(1),
              k.anchor("center"),
            ]);

            let coinVelY = -350;
            coin.onUpdate(() => {
              coin.pos.y += coinVelY * k.dt();
              coinVelY += 1200 * k.dt(); // gravity
              coin.scale.x = Math.sin(k.time() * 25);
              if (coin.pos.y > block.pos.y - 15 && coinVelY > 0) {
                k.destroy(coin);
              }
            });

            const feedback = k.add([
              k.text("Correct!", { size: 14 }),
              k.pos(player.pos.x + 20, player.pos.y - 20),
              k.color(16, 185, 129),
              k.anchor("center"),
            ]);
            feedback.onUpdate(() => {
              feedback.pos.y -= 60 * k.dt();
            });

            // Highlight other option blocks in the same zone as red
            k.get("option-block").forEach((b: any) => {
              if (b.qIndex === currentCheckpointIdx && b.optionIndex !== block.optionIndex) {
                b.color = k.rgb(239, 68, 68);
              }
            });

            // Destroy the gate
            k.get("gate").forEach((g: any) => {
              if (g.qIndex === currentCheckpointIdx) {
                k.destroy(g);
              }
            });

            // Destroy the final gate if this is the last question
            if (currentCheckpointIdx === questions.length - 1) {
              k.get("final-gate").forEach((fg: any) => {
                k.destroy(fg);
              });
            }

            k.wait(1.0, () => {
              k.destroy(feedback);
              currentCheckpointIdx++;
              isProcessingHit = false;
              hasXray = false; // consume XRAY vision
              updateHUD();
            });
          } else {
            block.color = k.rgb(239, 68, 68); // Turn red

            if (hasExtraLife) {
              hasExtraLife = false;
              comboCount = 0; // wrong answer breaks combo even with shield
              updateHUD();
              const feedback = k.add([
                k.text("Extra Life Used!", { size: 14 }),
                k.pos(player.pos.x + 20, player.pos.y - 20),
                k.color(244, 63, 94), // Pink/Rose
                k.anchor("center"),
              ]);
              feedback.onUpdate(() => {
                feedback.pos.y -= 60 * k.dt();
              });

              k.wait(1.0, () => {
                k.destroy(feedback);
                isProcessingHit = false;
              });
            } else {
              const feedback = k.add([
                k.text("Incorrect!", { size: 14 }),
                k.pos(player.pos.x + 20, player.pos.y - 20),
                k.color(239, 68, 68),
                k.anchor("center"),
              ]);
              feedback.onUpdate(() => {
                feedback.pos.y -= 60 * k.dt();
              });

              k.wait(1.0, () => {
                k.destroy(feedback);
                respawnPlayer();
                block.color = k.rgb(255, 255, 255); // Reset to original tint
                playerSpeed = Math.max(110, playerSpeed * 0.75);
                isProcessingHit = false;

                // Floating debuff feedback above player at checkpoint
                const speedFeedback = k.add([
                  k.text("Slow Down... (-25%)", { size: 10 }),
                  k.pos(player.pos.x + 20, player.pos.y - 40),
                  k.color(239, 68, 68), // Red
                  k.anchor("center"),
                ]);
                speedFeedback.onUpdate(() => {
                  speedFeedback.pos.y -= 50 * k.dt();
                });
                k.wait(1.5, () => {
                  k.destroy(speedFeedback);
                });
              });
            }
          }
        }
      });

      player.onCollide("mystery-box", (box: any) => {
        k.destroy(box);

        // Select a random powerup from 1 to 5
        const powerup = k.randi(1, 6);
        
        let powerupText = "";
        let textColor = k.rgb(255, 255, 255);

        if (powerup === 1) {
          // Speed boost 50%
          playerSpeed = playerSpeed * 1.5;
          powerupText = "Speed Boost +50%!";
          textColor = k.rgb(251, 191, 36); // Gold
        } else if (powerup === 2) {
          // Jump boost
          jumpForce = 650;
          powerupText = "Jump Boost Active!";
          textColor = k.rgb(34, 211, 238); // Cyan
        } else if (powerup === 3) {
          // Time add 10sec
          if (timeLimit > 0) {
            timeLeft = Math.min(timeLimit, timeLeft + 10);
            powerupText = "+10 Seconds!";
          } else {
            // Fallback: Speed boost 50%
            playerSpeed = playerSpeed * 1.5;
            powerupText = "Speed Boost +50%!";
            textColor = k.rgb(251, 191, 36);
          }
          textColor = k.rgb(74, 222, 128); // Green
        } else if (powerup === 4) {
          // XRAY vision
          hasXray = true;
          powerupText = "X-Ray Vision!";
          textColor = k.rgb(34, 211, 238); // Cyan
          highlightXrayBlock();
        } else if (powerup === 5) {
          // Extra Life
          hasExtraLife = true;
          powerupText = "Extra Life Shield Active!";
          textColor = k.rgb(244, 63, 94); // Pink/Rose
        }

        updateHUD();

        // Floating feedback above player
        const feedback = k.add([
          k.text(powerupText, { size: 12 }),
          k.pos(player.pos.x, player.pos.y - 40),
          k.color(textColor),
          k.anchor("center"),
        ]);
        feedback.onUpdate(() => {
          feedback.pos.y -= 50 * k.dt();
        });
        k.wait(2.0, () => {
          k.destroy(feedback);
        });
      });

      player.onCollide("finish", () => {
        k.go("win", { score, correctAnswers, total: questions.length });
      });
    });

    k.scene("win", (data: any) => {
      const finalScore  = data?.score          || 0;
      const totalQ      = Math.max(1, data?.total || 1);
      const correctA    = data?.correctAnswers  || 0;
      const pct         = correctA / totalQ;
      const stars       = pct >= 1.0 ? 3 : pct >= 0.6 ? 2 : 1;

      // Auto exit fullscreen after a longer pause so the player can admire their stars
      setTimeout(() => {
        onMinimizeToggle();
      }, 4000);

      // Title
      k.add([
        k.text("Level Cleared!", { size: 36 }),
        k.pos(400, 80),
        k.anchor("center"),
        k.color(16, 185, 129)
      ]);

      // ── Star rating ──────────────────────────────────────────────
      // Draw 3 stars; filled ones pulse slightly
      const starX = [300, 400, 500];
      for (let s = 0; s < 3; s++) {
        const filled = s < stars;
        const starObj = k.add([
          k.text(filled ? "★" : "☆", { size: 64 }),
          k.pos(starX[s], 185),
          k.anchor("center"),
          k.color(filled ? k.rgb(251, 191, 36) : k.rgb(80, 80, 80)),
        ]);
        // Filled stars gently pulse in size
        if (filled) {
          starObj.onUpdate(() => {
            starObj.scale = k.vec2(1 + Math.sin(k.time() * 4 + s) * 0.06);
          });
        }
      }

      // Label under the stars
      const starLabels = ["", "Keep practising!", "Well done!", "Perfect score!"];
      k.add([
        k.text(starLabels[stars], { size: 16 }),
        k.pos(400, 260),
        k.anchor("center"),
        k.color(255, 220, 100),
      ]);

      // Score + accuracy breakdown
      k.add([
        k.text(`Score: ${finalScore}   |   Correct: ${correctA} / ${totalQ}`, { size: 18 }),
        k.pos(400, 310),
        k.anchor("center"),
        k.color(255, 255, 255)
      ]);

      k.add([
        k.text("Returning to course…", { size: 13 }),
        k.pos(400, 380),
        k.anchor("center"),
        k.color(148, 163, 184),
      ]);

      onSubmitScore(Math.round((correctA / totalQ) * 100));
    });

    k.go("main");
  }

  // Setup overlay/start screen
  overlay.style.display = "flex";
  overlay.style.flexDirection = "column";
  overlay.style.justifyContent = "center";
  overlay.style.alignItems = "center";
  overlay.style.position = "absolute";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.background = "rgba(15, 23, 42, 0.95)";
  overlay.style.color = "#f8fafc";
  overlay.style.fontFamily = "system-ui, sans-serif";
  overlay.style.padding = "20px";
  overlay.style.boxSizing = "border-box";
  overlay.style.textAlign = "center";
  overlay.style.zIndex = "10";

  overlay.innerHTML = `
    <div style="max-width: 500px; display: flex; flex-direction: column; align-items: center; gap: 16px;">
      <div style="font-size: 48px; filter: drop-shadow(0 0 8px rgba(251,191,36,0.3));">🎮</div>
      <h2 style="font-size: 24px; margin: 0; color: #fbbf24; font-weight: 700; letter-spacing: 0.05em;">2D PLATFORMER QUIZ</h2>
      <p style="font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0;">
        Use <b>Arrow Keys</b> or <b>A/D</b> to move left/right.<br>
        Press <b>Spacebar</b> or <b>W</b> to jump.<br>
        Jump and hit the answer blocks from below to answer!
      </p>
      <button id="start-game-btn" style="
        margin-top: 8px;
        background: linear-gradient(135deg, #fbbf24, #d97706);
        color: #0f172a;
        border: none;
        border-radius: 8px;
        padding: 12px 28px;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s;
        box-shadow: 0 4px 14px rgba(217, 119, 6, 0.4);
      ">START GAME</button>
    </div>
  `;

  const startBtn = overlay.querySelector("#start-game-btn") as HTMLButtonElement;
  if (startBtn) {
    startBtn.addEventListener("mouseenter", () => {
      startBtn.style.transform = "scale(1.05)";
      startBtn.style.boxShadow = "0 6px 20px rgba(217, 119, 6, 0.6)";
    });
    startBtn.addEventListener("mouseleave", () => {
      startBtn.style.transform = "scale(1)";
      startBtn.style.boxShadow = "0 4px 14px rgba(217, 119, 6, 0.4)";
    });

    startBtn.addEventListener("click", () => {
      // Toggle fullscreen/maximize
      onMinimizeToggle();
      // Hide overlay
      overlay.style.display = "none";
      // Load and run the game
      setTimeout(loadKaboomAndRun, 100);
    });
  }
}
