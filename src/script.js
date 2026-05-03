class MovementControls {
    constructor() {
        this.keys = {};
        document.addEventListener('keydown', e => {
            if ([37, 38, 39, 40].indexOf(e.which) >= 0) {
                e.preventDefault();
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

    get x() {
        if (this.keys[37]) return -1;
        if (this.keys[39]) return 1;
        return 0;
    }

    get y() {
        if (this.keys[38]) return -1; // Up arrow for jump
        if (this.keys[40]) return 1; // Down arrow (optional)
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
    speed = 6;
    rectWidth = 50;
    rectHeight = 100;

    constructor() {
        this.attackWidth = this.rectWidth * 1.5;
        this.attackHeight = this.rectHeight / 2.5;    
    }

    start(width, height) {
        this.x = width - this.rectWidth / 2;
        this.y = height - this.rectHeight;
        return { x: this.x, y: this.y };
    }

    move(x, y, characterStartY) {
        if (y < 0 && this.vy === undefined) {
            if (x != 0) this.vx = 5 * x; else this.vx = 0;
            this.vy = -16; // jump strength
        }
    
        if (this.vy !== undefined) {
            this.vy += 0.6; // gravity
            this.y += this.vy;
            this.x += this.vx;
            if (this.y >= characterStartY) {
                this.y = characterStartY;
                this.vy = undefined;
                this.vx = undefined;
            }

            return { moveX: this.x, moveY: this.y, fillStyle: 'red' };
        }

        if (x != 0) {
            this.x += x * this.speed;
        }

        return { moveX: this.x, moveY: this.y, fillStyle: 'red' };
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

const { width, height} = canvas;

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

    // Limpa tela
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // Preenche cenario
    ctx.fillStyle = ground.color;
    ctx.fillRect(0, height - ground.height, ground.width, ground.height);

    // Ações personagem (horizontal movement only)
    const { moveX, moveY, fillStyle } = character.move(x, y, characterStartY);
    ctx.fillStyle = fillStyle;
    ctx.fillRect(moveX, moveY, character.rectWidth, character.rectHeight);
    if (attackControls.action) {
        const { attackX, attackY, fillStyle } = character.attack();
        ctx.fillStyle = fillStyle;
        ctx.fillRect(attackX, attackY, character.attackWidth, character.attackHeight);
    }
}

requestAnimationFrame(loop);