const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const menu = document.getElementById('menu');
const winScreen = document.getElementById('winScreen');

// ========================
// ЗВУКОВЫЕ ЭФФЕКТЫ (SFX)
// ========================
// Вставляй свои прямые ссылки на .mp3 / .wav файлы сюда ↓↓↓
// Примеры ссылок (короткие звуки 0.5-2 сек):
// Jump: https://example.com/bunny_jump.mp3
// Carrot: https://example.com/carrot_eat.mp3
// Boss Appear: https://example.com/boss_appear.mp3
// Boss Death: https://example.com/boss_death.mp3
const SFX_LINKS = {
    jump: 'https://www.dropbox.com/scl/fi/gxbqa68k71sj4u6z9z55p/generate_me_sound_of_-1-1770553603873-1.mp3?rlkey=m8chnqc2zwz7pw3007cq07s53&st=myk99x3n&dl=0', // ← твой прыжок (прямая ссылка)
    carrot: 'https://wee-purple-ocbunks0gg.edgeone.app/generate_me_sound_of_#1-1770553603873%20(2).mp3', // ← вставь свою ссылку на звук морковки
    bossDeath: 'https://files.catbox.moe/xyz123.mp3' // ← вставь свою ссылку на смерть босса
};

// Создаём звуки (один раз)
const sfx = {
    jump: new Audio(SFX_LINKS.jump),
    carrot: new Audio(SFX_LINKS.carrot),
    bossAppear: new Audio(SFX_LINKS.bossAppear),
    bossDeath: new Audio(SFX_LINKS.bossDeath)
};
Object.values(sfx).forEach(sound => {
    sound.volume = 0.6; // Громкость (0.0 - 1.0)
    sound.preload = 'auto'; // Предзагрузка
});

let difficulty = '';
let currentLevel = 0;
let levels = {};
const MUSIC_LINKS = {
    easy: 'https://example.com/easy_relaxed_sky_loop.mp3', // ← СЮДА СВОЮ ССЫЛКУ НА ЛЁГКУЮ МУЗЫКУ
    medium: 'https://example.com/medium_building_tension_loop.mp3', // ← СЮДА СВОЮ ССЫЛКУ НА СРЕДНЮЮ
    hard: 'https://example.com/hard_epic_intense_loop.mp3' // ← СЮДА СВОЮ ССЫЛКУ НА СЛОЖНУЮ
};
let currentMusic = null;
// Создаём аудио-элементы
const bgMusic = {
    easy: new Audio(MUSIC_LINKS.easy),
    medium: new Audio(MUSIC_LINKS.medium),
    hard: new Audio(MUSIC_LINKS.hard)
};
Object.values(bgMusic).forEach(music => {
    music.loop = true;
    music.volume = 0.45; // можно изменить громкость (0.0 – 1.0)
});
// Константы физики (замедлены, но гравитация ящиков усилена для лёгкого падения)
let GRAVITY = 0.6;
let FRICTION = 0.92;
let BOX_PUSH_SPEED = 3; // Не используется напрямую, теперь velX
let BOX_GRAVITY = 1.0; // Увеличено для easier fall
// Уровни (ящики теперь [x, y, size, velY, velX])
levels.easy = [
    { platforms: [[0, 550, 800, 50], [200, 400, 200, 20], [500, 300, 150, 20]], boxes: [], carrot: [700, 500], boss: null },
    { platforms: [[0, 550, 800, 50], [100, 450, 150, 20], [400, 350, 200, 20]], boxes: [[250, 500, 50, 0, 0]], carrot: [550, 300], boss: null },
    { platforms: [[0, 550, 800, 50], [50, 400, 100, 20], [300, 300, 150, 20], [600, 200, 100, 20]], boxes: [[150, 500, 50, 0, 0]], carrot: [650, 150], boss: null },
    { platforms: [[0, 550, 800, 50], [0, 400, 200, 20], [300, 250, 150, 20], [500, 150, 150, 20]], boxes: [[100, 500, 50, 0, 0], [400, 500, 50, 0, 0]], carrot: [700, 100], boss: null },
    { platforms: [[0, 550, 800, 50], [100, 450, 100, 20], [250, 350, 100, 20], [400, 250, 100, 20], [550, 150, 100, 20]], boxes: [[150, 500, 50, 0, 0]], carrot: [600, 100], boss: {x: 600, y: 90, width: 60, height: 60, health: 3, velX: 1, attackTimer: 0, isAttacking: false, baseX: 600} }
];
levels.medium = [
    { platforms: [[0, 550, 800, 50], [50, 450, 100, 20], [200, 350, 150, 20], [400, 250, 200, 20]], boxes: [[100, 500, 50, 0, 0]], carrot: [700, 200], boss: null },
    { platforms: [[0, 550, 800, 50], [0, 400, 150, 20], [300, 300, 100, 20], [500, 200, 150, 20], [700, 100, 100, 20]], boxes: [[150, 500, 50, 0, 0], [350, 500, 50, 0, 0]], carrot: [750, 50], boss: null },
    { platforms: [[0, 550, 800, 50], [100, 400, 100, 20], [250, 300, 150, 20], [450, 200, 100, 20], [650, 100, 100, 20]], boxes: [[200, 500, 50, 0, 0]], carrot: [500, 150], boss: null },
    { platforms: [[0, 550, 800, 50], [50, 450, 200, 20], [300, 350, 150, 20], [550, 250, 100, 20]], boxes: [[100, 500, 50, 0, 0], [400, 500, 50, 0, 0]], carrot: [600, 200], boss: null },
    { platforms: [[0, 550, 800, 50], [0, 400, 100, 20], [150, 300, 100, 20], [300, 200, 150, 20], [500, 100, 200, 20]], boxes: [[50, 500, 50, 0, 0], [250, 500, 50, 0, 0]], carrot: [700, 50], boss: {x: 550, y: 40, width: 60, height: 60, health: 5, velX: 1.2, attackTimer: 0, isAttacking: false, baseX: 550} }
];
levels.hard = [
    { platforms: [[0, 550, 800, 50], [50, 450, 50, 20], [150, 350, 50, 20], [300, 250, 100, 20], [500, 150, 50, 20], [650, 250, 100, 20]], boxes: [[100, 500, 50, 0, 0], [350, 500, 50, 0, 0]], carrot: [700, 200], boss: null },
    { platforms: [[0, 550, 800, 50], [0, 400, 50, 20], [100, 300, 50, 20], [200, 200, 50, 20], [400, 400, 50, 20], [500, 300, 50, 20], [600, 200, 50, 20]], boxes: [[50, 500, 50, 0, 0], [250, 500, 50, 0, 0], [450, 500, 50, 0, 0]], carrot: [650, 150], boss: null },
    { platforms: [[0, 550, 800, 50], [50, 450, 50, 20], [150, 350, 50, 20], [300, 250, 50, 20], [450, 150, 100, 20]], boxes: [[100, 500, 50, 0, 0]], carrot: [500, 100], boss: null },
    { platforms: [[0, 550, 800, 50], [100, 400, 50, 20], [200, 300, 50, 20], [350, 200, 100, 20], [500, 400, 50, 20]], boxes: [[150, 500, 50, 0, 0], [400, 500, 50, 0, 0]], carrot: [550, 350], boss: null },
    { platforms: [[0, 550, 800, 50], [0, 450, 50, 20], [100, 350, 50, 20], [200, 250, 50, 20], [350, 150, 50, 20], [500, 450, 50, 20], [600, 350, 50, 20], [700, 250, 50, 20], [450, 150, 100, 20]], boxes: [[50, 500, 50, 0, 0], [250, 500, 50, 0, 0], [450, 500, 50, 0, 0]], carrot: [750, 200], boss: {x: 500, y: 90, width: 60, height: 60, health: 10, velX: 1.5, attackTimer: 0, isAttacking: false, baseX: 500} }
];
// Игрок
// Игрок — увеличен размер, чуть быстрее
let player = {
    x: 50,
    y: 500,
    width: 90,          // ← было 45, теперь 90 (в 2 раза крупнее)
    height: 90,         // ← пропорционально
    velX: 0,
    velY: 0,
    speed: 5.2,         // ← было 4, теперь быстрее, но всё ещё комфортно
    jump: -18,          // ← прыжок выше, чтобы соответствовал размеру
    facingRight: true,
    onGround: false
};
// Изображения
let idleRabbit = new Image(); idleRabbit.src = 'https://i.postimg.cc/sD5GXg7V/38056d35_2584_4f3b_857f_8bffc8134906_removebg_preview_(1).png';
let movingRabbit = new Image(); movingRabbit.src = 'https://i.postimg.cc/vm2cjgF4/71b4124d_e355_4081_9b62_d1fd653136d8_removebg_preview.png';
let jumpingRabbit = new Image(); jumpingRabbit.src = 'https://i.postimg.cc/GtGtHXB2/Chat_GPT_Image_Jan_18_2026_07_11_49_AM_removebg_preview.png';
let bossIdle = new Image(); bossIdle.src = 'https://i.postimg.cc/kgnGgF7W/cc48e812_e994_4e0e_aa30_64fd7f23915a_removebg_preview.png';
let bossAttack = new Image(); bossAttack.src = 'https://i.postimg.cc/4ykNkp8G/Chat_GPT_Image_Jan_18_2026_07_09_09_AM.png';
// Клавиши
let keys = {};
window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
// Старт игры
function startGame(diff) {
    difficulty = diff;
    currentLevel = 0;

    if (diff === 'easy') {
        player.speed = 5.8;
        player.jump = -19;
        GRAVITY = 0.55;
    } else if (diff === 'medium') {
        player.speed = 5.3;
        player.jump = -17;
        GRAVITY = 0.65;
    } else {
        player.speed = 4.9;
        player.jump = -15.5;
        GRAVITY = 0.75;
    }

    // ... остальной код startGame (музыка, display и т.д.)

    // Музыка — запуск
    if (currentMusic) {
        currentMusic.pause();
        currentMusic.currentTime = 0;
    }
    currentMusic = bgMusic[diff];
    currentMusic.play().catch(() => {
        console.log('Автозапуск музыки заблокирован. Нажми на экран или кнопку для запуска звука.');
      // После currentMusic.play()
unlockAudio(); // на всякий случай
    });
    menu.style.display = 'none';
    canvas.style.display = 'block';
    winScreen.style.display = 'none';
    loadLevel();
    gameLoop();
}
// Возврат в меню
function backToMenu() {
    winScreen.style.display = 'none';
    menu.style.display = 'flex';
    canvas.style.display = 'none';
    difficulty = '';
    currentLevel = 0;
}
// Загрузка уровня
function loadLevel() {
    player.x = 50;
    player.y = 500;
    player.velX = 0;
    player.velY = 0;
    player.onGround = false;
    const levelData = levels[difficulty][currentLevel];
    if (levelData.boss) {
        const barrierHeight = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 5;
        const boxSize = 50;
        const barrierX = levelData.carrot[0] - boxSize - 10;
        for (let i = 0; i < barrierHeight; i++) {
            levelData.boxes.push([barrierX, 550 - (i + 1) * boxSize, boxSize, 0, 0]);
        }
        // Звук появления босса
        sfx.bossAppear.currentTime = 0;
        sfx.bossAppear.play().catch(() => {});
    }
}
// Цикл
let gameLoopId;
let time = 0;
function gameLoop() {
    time += 0.016;
    update();
    draw();
    gameLoopId = requestAnimationFrame(gameLoop);
}
// Обновление
function update() {
    const levelData = levels[difficulty][currentLevel];
    // Движение игрока
    if (keys['a'] || keys['arrowleft']) {
        player.velX = -player.speed;
        player.facingRight = false;
    } else if (keys['d'] || keys['arrowright']) {
        player.velX = player.speed;
        player.facingRight = true;
    } else {
        player.velX *= FRICTION;
    }
    // Прыжок (W/Up/Space)
    if ((keys['w'] || keys['arrowup'] || keys[' ']) && player.onGround) {
        player.velY = player.jump;
        player.onGround = false;
        sfx.jump.currentTime = 0; // Сброс для повторного проигрывания
        sfx.jump.play().catch(() => {}); // play() с catch для мобильных
    }
    // Горизонтальное движение игрока + коллизии
    player.x += player.velX;
    for (let plat of levelData.platforms) {
        const rect = {x: plat[0], y: plat[1], width: plat[2], height: plat[3]};
        if (checkCollision(player, rect)) {
            if (player.velX > 0) {
                player.x = rect.x - player.width;
            } else if (player.velX < 0) {
                player.x = rect.x + rect.width;
            }
            player.velX = 0;
        }
    }
    // Вертикальное движение игрока + коллизии
    player.velY += GRAVITY;
    player.y += player.velY;
    player.onGround = false;
    for (let plat of levelData.platforms) {
        const rect = {x: plat[0], y: plat[1], width: plat[2], height: plat[3]};
        if (checkCollision(player, rect)) {
            if (player.velY > 0) {
                player.y = rect.y - player.height;
                player.velY = 0;
                player.onGround = true;
            } else if (player.velY < 0) {
                player.y = rect.y + rect.height;
                player.velY = 0;
            }
        }
    }
    // Ящики: полная физика с velX для easier fall
    for (let i = 0; i < levelData.boxes.length; i++) {
        let box = levelData.boxes[i];
        // Горизонталь
        box[0] += box[4];
        // Коллизии горизонтальные с платформами
        for (let plat of levelData.platforms) {
            let rect = {x: plat[0], y: plat[1], width: plat[2], height: plat[3]};
            let boxRect = {x: box[0], y: box[1], width: box[2], height: box[2]};
            if (checkCollision(boxRect, rect)) {
                if (box[4] > 0) {
                    box[0] = rect.x - box[2];
                } else if (box[4] < 0) {
                    box[0] = rect.x + rect.width;
                }
                box[4] = 0;
            }
        }
        // Коллизии горизонтальные с другими ящиками (цепной push)
        for (let j = 0; j < levelData.boxes.length; j++) {
            if (i !== j) {
                let other = levelData.boxes[j];
                let otherRect = {x: other[0], y: other[1], width: other[2], height: other[2]};
                let boxRect = {x: box[0], y: box[1], width: box[2], height: box[2]};
                if (checkCollision(boxRect, otherRect)) {
                    let push = box[4];
                    if (push > 0) {
                        box[0] = otherRect.x - box[2];
                    } else if (push < 0) {
                        box[0] = otherRect.x + otherRect.width;
                    }
                    other[4] += push;
                    box[4] = 0;
                }
            }
        }
        // Коллизия с игроком горизонтальная (push)
        let boxRectH = {x: box[0], y: box[1], width: box[2], height: box[2]};
        if (checkCollision(player, boxRectH)) {
            if (Math.abs(player.velX) > 0) {
                let push = player.velX * 1.2;
                box[4] += push;
                player.velX = 0;
                if (push > 0) player.x = box[0] - player.width;
                else player.x = box[0] + box[2];
            }
        }
        // Вертикаль
        box[3] += BOX_GRAVITY;
        box[1] += box[3];
        // Проверка хита босса (перед коллизиями, чтобы hit во время падения)
        if (levelData.boss) {
            let boxRect = {x: box[0], y: box[1], width: box[2], height: box[2]};
            if (checkCollision(boxRect, levelData.boss) && box[3] > 0) {
                levelData.boss.health--;
                levelData.boxes.splice(i, 1);
                i--;
                if (levelData.boss.health <= 0) {
                    sfx.bossDeath.currentTime = 0;
                    sfx.bossDeath.play().catch(() => {});
                    levelData.boss = null; // Босс мёртв — теперь можно собрать морковку!
                }
                continue;
            }
        }
        // Коллизии вертикальные с платформами
        let boxOnGround = false;
        for (let plat of levelData.platforms) {
            const rect = {x: plat[0], y: plat[1], width: plat[2], height: plat[3]};
            let boxRect = {x: box[0], y: box[1], width: box[2], height: box[2]};
            if (checkCollision(boxRect, rect)) {
                if (box[3] > 0) {
                    box[1] = rect.y - box[2];
                    box[3] = 0;
                    boxOnGround = true;
                } else if (box[3] < 0) {
                    box[1] = rect.y + rect.height;
                    box[3] = 0;
                }
            }
        }
        // Коллизии вертикальные с другими ящиками
        for (let j = 0; j < levelData.boxes.length; j++) {
            if (i !== j) {
                const other = levelData.boxes[j];
                const otherRect = {x: other[0], y: other[1], width: other[2], height: other[2]};
                let boxRect = {x: box[0], y: box[1], width: box[2], height: box[2]};
                if (checkCollision(boxRect, otherRect)) {
                    if (box[3] > 0) {
                        box[1] = otherRect.y - box[2];
                        box[3] = 0;
                        boxOnGround = true;
                    } else if (box[3] < 0) {
                        box[1] = otherRect.y + otherRect.height;
                        box[3] = 0;
                    }
                }
            }
        }
        // Коллизия с игроком вертикальная
        let boxRectV = {x: box[0], y: box[1], width: box[2], height: box[2]};
        if (checkCollision(player, boxRectV)) {
            if (player.velY > 0) {
                player.y = box[1] - player.height;
                player.velY = 0;
                player.onGround = true;
            } else if (player.velY < 0) {
                player.y = box[1] + box[2];
                player.velY = 0;
            }
        }
        // Трение, если на земле
        if (boxOnGround) {
            box[4] *= FRICTION;
        }
    }
    // Босс
    if (levelData.boss) {
        let boss = levelData.boss;
        boss.x += boss.velX;
        if (boss.x > boss.baseX + 50 || boss.x < boss.baseX - 50) boss.velX = -boss.velX;
        boss.attackTimer += 0.016;
        if (!boss.isAttacking && boss.attackTimer > (5 + Math.random() * 5)) {
            boss.isAttacking = true;
            boss.attackTimer = 0;
            const stackHeight = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 5;
            const boxSize = 50;
            const spawnX = player.x + Math.random() * 100 - 50; // Над игроком
            for (let i = 0; i < stackHeight; i++) {
                levelData.boxes.push([spawnX, 0 - i * boxSize, boxSize, 0, 0]);
            }
        }
        if (boss.isAttacking && boss.attackTimer > 2) {
            boss.isAttacking = false;
            boss.attackTimer = 0;
        }
    }
    // Морковка
    const carrot = {x: levelData.carrot[0], y: levelData.carrot[1], width: 25, height: 25};
    if (checkCollision(player, carrot) && !levelData.boss) {
        sfx.carrot.currentTime = 0;
        sfx.carrot.play().catch(() => {});
        currentLevel++;
        if (currentLevel >= 5) {
            canvas.style.display = 'none';
            winScreen.style.display = 'flex';
            cancelAnimationFrame(gameLoopId);
        } else {
            loadLevel();
        }
    }
    // Границы
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;
    if (player.y > canvas.height + 50) loadLevel();
}
// Коллизия
function checkCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}
// Рисование (без изменений, кроме UI)
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const levelData = levels[difficulty][currentLevel];
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(10, 10, 280, 45);
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 22px Poppins, Arial';
    ctx.textAlign = 'left';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 10;
    let uiText = `${difficulty.toUpperCase()} УРОВЕНЬ ${currentLevel + 1}/5`;
    if (levelData.boss) uiText += ` | БОСС: ${levelData.boss.health} ❤️`;
    ctx.fillText(uiText, 25, 38);
    ctx.shadowBlur = 0;
    drawCloud(100 + Math.sin(time * 0.5) * 30, 80 + Math.sin(time * 0.3) * 10, 120);
    drawCloud(400 + Math.sin(time * 0.4) * 25, 150 + Math.sin(time * 0.2) * 15, 100);
    drawCloud(650 + Math.sin(time * 0.6) * 20, 60 + Math.sin(time * 0.4) * 12, 90);
    ctx.fillStyle = '#F0F8FF';
    ctx.shadowColor = '#87CEEB';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 5;
    for (let plat of levelData.platforms) {
        ctx.fillRect(plat[0], plat[1], plat[2], plat[3]);
        drawCloud(plat[0] + 25, plat[1] - 20, 40);
        drawCloud(plat[0] + plat[2] - 45, plat[1] - 20, 40);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#8B4513';
    ctx.shadowColor = '#654321';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    for (let box of levelData.boxes) {
        ctx.fillRect(box[0], box[1], box[2], box[2]);
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(box[0] + 8, box[1] + 8, box[2] - 16, box[2] - 16);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#8B4513';
    if (levelData.boss) {
        ctx.save();
        ctx.translate(levelData.boss.x, levelData.boss.y);
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 10;
        let bossImage = levelData.boss.isAttacking ? bossAttack : bossIdle;
        if (bossImage.complete) {
            ctx.drawImage(bossImage, 0, 0, levelData.boss.width, levelData.boss.height);
        } else {
            ctx.fillStyle = '#4B0082';
            ctx.fillRect(0, 0, levelData.boss.width, levelData.boss.height);
        }
        ctx.restore();
    }
    const carrotX = levelData.carrot[0];
    const carrotY = levelData.carrot[1];
    const pulse = 1 + 0.15 * Math.sin(time * 8);
    ctx.save();
    ctx.translate(carrotX + 12.5, carrotY + 12.5);
    ctx.scale(pulse, pulse);
    ctx.translate(-12.5, -12.5);
    ctx.shadowColor = '#FF4500';
    ctx.shadowBlur = 25 + 10 * Math.sin(time * 5);
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.moveTo(12.5, 0);
    ctx.lineTo(2.5, 25);
    ctx.lineTo(22.5, 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#32CD32';
    ctx.beginPath();
    ctx.moveTo(12.5, -5);
    ctx.lineTo(7.5, 5);
    ctx.lineTo(17.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    let drawX = player.x, drawY = player.y;
    if (!player.facingRight) {
        ctx.translate(drawX + player.width, drawY);
        ctx.scale(-1, 1);
        ctx.translate(-player.width, 0);
    } else {
        ctx.translate(drawX, drawY);
    }
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    let currentImage;
    if (player.velY !== 0) {
        currentImage = jumpingRabbit;
    } else if (Math.abs(player.velX) > 0.5 && player.onGround) {
        currentImage = movingRabbit;
    } else {
        currentImage = idleRabbit;
    }
    if (currentImage.complete && currentImage.naturalHeight !== 0) {
        ctx.drawImage(currentImage, 0, 0, player.width, player.height);
    } else {
        // Векторный запасной
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(22.5, 33, 24, 0, Math.PI * 2);
        ctx.fill();
        // ... (остальное можно добавить, но для краткости опущу)
    }
    ctx.restore();
}
// Облако
function drawCloud(x, y, size) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.shadowColor = '#FFF';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.55, 0, Math.PI * 2);
    ctx.arc(x + size * 0.45, y - size * 0.15, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x - size * 0.35, y - size * 0.15, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.75, y + size * 0.1, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}
 
 
