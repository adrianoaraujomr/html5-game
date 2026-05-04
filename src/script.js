class MovementControls {
    constructor() {
        this.doubleTapTime = 200; // ms TODO: Alterar tempo da aplicação para frames em vez de segundos
        this.keys = {};
        this.lastPress = { 37: 0, 39: 0 };
        this.wantsDash = false;

        document.addEventListener('keydown', e => {
            if ([37, 38, 39, 40].indexOf(e.which) >= 0) {
                e.preventDefault();
            }

            // Detect double tap
            if (!this.keys[e.which]) {
                const now = Date.now();
                if (e.which === 37 || e.which === 39) {
                    if (now - this.lastPress[e.which] < this.doubleTapTime) {
                        this.wantsDash = true;
                    }
                    this.lastPress[e.which] = now;
                }
            }

            this.keys[e.which] = true;
        }, false);

        document.addEventListener('keyup', e => {
            this.keys[e.which] = false;
        }, false);
    }

    get action() {
        return this.keys[32];
    }

    get dash() {
        // Shift key (16), C key (67) or double-tap trigger
        if (this.keys[16] || this.keys[67] || this.wantsDash) {
            this.wantsDash = false;
            return true;
        }
        return false;
    }

    get x() {
        if (this.keys[37]) return -1;
        if (this.keys[39]) return 1;
        return 0;
    }

    get y() {
        if (this.keys[38]) return -1; // Up arrow for jump
        if (this.keys[40]) return 1; // Down arrow
        return 0;
    }
}

class AttackControls {
    constructor() {
        this.keys = {};
        document.addEventListener('keydown', e => {
            if ([65, 68].indexOf(e.which) >= 0) {
                e.preventDefault();
            }
            this.keys[e.which] = true;
        }, false);

        document.addEventListener('keyup', e => {
            this.keys[e.which] = false;
        }, false);
    }

    get action() {
        return this.keys[65] || this.keys[68];
    }
}

class Character {
    // Constants
    //  Dash
    DASH_SPEED = 15;
    DASH_DURATION = 5; // DASH_DURATION e DASH_SPEED controlam distancia
    DASH_COOLDOWN = 15;
    //  Jump
    JUMP_DISTANCE_X = 5;
    JUMP_DISTANCE_Y = -16;
    JUMP_GRAVITY = 0.6;
    JUMP_COOLDOWN = 10;

    bufferFrams = 20;
    speed = 6;
    rectWidth = 50;
    rectHeight = 100;

    constructor() {
        this.facing = 1; // 1 for right, -1 for left

        // Attacks
        this.attackWidth = this.rectWidth * 1.5;
        this.attackHeight = this.rectHeight / 2.5;

        // Velocities
        this.vx = undefined;
        this.vy = undefined;

        // Jump
        this.jumpCooldown = 0;

        // Dash
        this.isDashing = false;
        this.dashDuration = 0;
        this.dashCooldown = 0; 
    }

    start(width, height) {
        this.x = width - this.rectWidth / 2;
        this.y = height - this.rectHeight;
        return { x: this.x, y: this.y };
    }

    move(x, y, characterStartY, wantToDash) {
        // Cooldown timer reduction
        if (this.jumpCooldown > 0) {
            this.jumpCooldown--;
        }
        if (this.dashCooldown > 0) {
            this.dashCooldown--;
        }

        // Update facing direction when moving horizontally
        if (x !== 0 && !this.isDashing) {
            this.facing = x;
        }

        // Start dash if requested, available, and not already dashing
        if (wantToDash && this.dashCooldown === 0 && !this.isDashing) {
            this.isDashing = true;
            this.dashDuration = this.DASH_DURATION;
            this.dashCooldown = this.DASH_COOLDOWN;
            this.savedVy = this.vy; // Air Dash
            this.vy = undefined; // Air Dash
        }

        if (this.isDashing) {
            this.dashDuration--;
            this.x += this.facing * this.DASH_SPEED;

            // Canvas boundary checks
            if (this.x < 0) this.x = 0;
            if (this.x > 1080 - this.rectWidth) this.x = 1080 - this.rectWidth;

            if (this.dashDuration <= 0) {
                this.isDashing = false;
                this.vy = this.savedVy;
            }

            // Highlight in vibrant cyan color for premium feel
            return { moveX: this.x, moveY: this.y, fillStyle: '#00f2fe' };
        }

        // Normal jump initiation
        if (y < 0 && this.vy === undefined) {
            this.vx = x !== 0 ? this.JUMP_DISTANCE_X * x : 0;
            this.vy = this.JUMP_DISTANCE_Y; // jump strength
        }

        // Handle jumping / falling physics
        if (this.vy !== undefined) {
            this.vy += this.JUMP_GRAVITY;
            this.y += this.vy;
            this.x += this.vx;

            // Stop at ground level
            if (this.y >= characterStartY) {
                this.y = characterStartY;
                this.vy = undefined;
                this.vx = undefined;
                this.jumpCooldown = this.JUMP_COOLDOWN;
            }
        } else {
            // Standard ground movement
            this.x += x * this.speed;
        }

        // Standard boundary checks
        if (this.x < 0) this.x = 0;
        if (this.x > 1080 - this.rectWidth) this.x = 1080 - this.rectWidth;

        // Visual design: slightly different color while on cooldown vs ready
        const fillStyle = this.dashCooldown > 0 || this.jumpCooldown > 0 ? '#ff5e62' : 'red';
        return { moveX: this.x, moveY: this.y, fillStyle };
    }

    attack() {  
        return { attackX: this.x + this.rectWidth, attackY: this.y + (this.rectHeight / 2) + (this.rectHeight / 2 - this.attackHeight), fillStyle: 'blue' };
    }
}

class Ground {
    color = 'grey'
    width
    height

    constructor(w, h) {
        this.height = h
        this.width = w
    }
}

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');

const { width, height } = canvas;

const character = new Character();
const keyControls = new MovementControls();
const attackControls = new AttackControls();
const ground = new Ground(width, 50);

const groundY = height - ground.height;
let { x, y } = character.start(width/4, groundY);
const characterStartY = y;

ctx.fillStyle = 'red';        
ctx.fillRect(x, y, character.rectWidth, character.rectHeight);

function loop() {
    requestAnimationFrame(loop);
    
    const x = keyControls.x;
    const y = keyControls.y;
    const wantToDash = keyControls.dash;

    // Limpa tela
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // Preenche cenario
    ctx.fillStyle = ground.color;
    ctx.fillRect(0, height - ground.height, ground.width, ground.height);

    // Ações personagem
    const { moveX, moveY, fillStyle } = character.move(x, y, characterStartY, wantToDash);
    ctx.fillStyle = fillStyle;
    ctx.fillRect(moveX, moveY, character.rectWidth, character.rectHeight);
    
    if (attackControls.action) {
        const { attackX, attackY, fillStyle } = character.attack();
        ctx.fillStyle = fillStyle;
        ctx.fillRect(attackX, attackY, character.attackWidth, character.attackHeight);
    }
}

requestAnimationFrame(loop);