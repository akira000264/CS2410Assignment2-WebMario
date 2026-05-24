import { KeyAction } from "./InputController";
import { PlayerConfig } from "../components/PlayerConfig";

export class PlayerPhysics {
    private playerConfig: PlayerConfig | null = null;
    private vx: number = 0;
    private vy: number = 0;
    private jumpHoldTime: number = 0;
    private _stompRequested: boolean = false;
    private _bumpBackRequested: boolean = false;
    private _hitBackRequested: boolean = false;

    constructor(ctx: PlayerConfig) {
        this.playerConfig = ctx;
    };

    update(dt: number, actions: number, isGrounded: boolean, isJustJump: boolean) {
        if (!this.playerConfig) {
            console.warn("PlayerConfig is not set for PlayerPhysics.");
            return;
        }
        const isLeft = (actions & KeyAction.LEFT) !== 0;
        const isRight = (actions & KeyAction.RIGHT) !== 0;
        const isJump = (actions & KeyAction.JUMP) !== 0;

        // Horizontal movement
        // vx = v0 + at
        if (isLeft) {
            this.vx -= this.playerConfig.acceleration * dt;
        } else if (isRight) {
            this.vx += this.playerConfig.acceleration * dt;
        } else {
            // 沒按任何鍵，摩擦力減速到 0
            if (this.vx > 0) {
                this.vx = Math.max(0, this.vx - this.playerConfig.friction * dt);
            } else if (this.vx < 0) {
                this.vx = Math.min(0, this.vx + this.playerConfig.friction * dt);
            }
        }

        if (this._hitBackRequested) {
            this.vx = this.vx * 0.05;
            this._hitBackRequested = false;
        }

        this.vx = Math.max(-this.playerConfig.maxSpeed, Math.min(this.vx, this.playerConfig.maxSpeed));

        // Vertical movement
        // isJustJump = 按下跳躍鍵且之前沒有按
        // 起跳
        if (isJustJump && isGrounded) {
            this.vy = this.playerConfig.jumpInitialVel;
            this.jumpHoldTime = 0;
        }

        // 補力
        if (isJump && !isGrounded && this.jumpHoldTime < this.playerConfig.jumpHoldMaxTime) {
            this.vy += this.playerConfig.jumpHoldAccel * dt;
            this.jumpHoldTime += dt;
        }

        // 重力
        if (this.vy > 0) {
            this.vy -= this.playerConfig.riseGravity * dt;
        } else if (!isGrounded) {
            this.vy -= this.playerConfig.fallGravity * dt;
        }

        if (this._stompRequested) {
            this.vy = this.playerConfig.jumpInitialVel;
            this.jumpHoldTime = 0;
            this._stompRequested = false;
        }

        if (this._bumpBackRequested) {
            this.vy = this.playerConfig.maxFallSpeed * 0.05;
            this.jumpHoldTime = 0;
            this._bumpBackRequested = false;
        }

        // clamp
        this.vy = Math.max(this.vy, this.playerConfig.maxFallSpeed);

        // 落地清零
        if (isGrounded && this.vy < 0) {
            this.vy = 0;
            this.jumpHoldTime = 0;
        }

    }

    get getVx() {
        return this.vx;
    }

    get getVy() {
        return this.vy;
    }

    public requestStomp(): void {
        this._stompRequested = true;
    }

    public requestBumpBack(): void {
        this._bumpBackRequested = true;
    }

    public requestHitBack(): void {
        this._hitBackRequested = true;
    }

    public forceStopX(): void {
        this.vx = 0;
    }

}