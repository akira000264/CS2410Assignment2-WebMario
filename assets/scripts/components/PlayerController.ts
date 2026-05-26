import { _decorator, Component, RigidBody2D, Vec2, Rect, BoxCollider2D, Contact2DType, IPhysics2DContact, PhysicsSystem2D, EPhysics2DDrawFlags, ERaycast2DType } from "cc";
import { InputController, KeyAction } from "../core/InputController";
import { PlayerConfig } from "./PlayerConfig";
import { PlayerPhysics } from "../core/PlayerPhysics";
import { PlayerAnimator, PlayerState } from "./PlayerAnimator";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { GameEvents, GameEvent } from "../core/GameEvents";
const { ccclass, property } = _decorator;

@ccclass("PlayerController")
export class PlayerController extends Component {

    private inputController: InputController | null = null;
    private playerPhysics: PlayerPhysics | null = null;

    private _isGrounded: boolean = false;
    private _groundContactCount: number = 0;

    private _isDead: boolean = false;

    private _isFrozen: boolean = false;
    @property
    private invincibleDuration: number = 3.0; // 無敵時間（秒）

    @property
    deathY: number = -300;

    @property
    spawnX: number = 0;

    @property
    spawnY: number = 0;

    private _isInvincible: boolean = false;
    private _isHitWall: boolean = false;

    @property(PlayerConfig)
    playerConfig: PlayerConfig | null = null;

    @property(RigidBody2D)
    rigidBody: RigidBody2D | null = null;

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    @property(PlayerAnimator)
    playerAnimator: PlayerAnimator | null = null;

    onLoad() {
        // Debug draw for physics
        // PhysicsSystem2D.instance.debugDrawFlags = EPhysics2DDrawFlags.Aabb |
        //     EPhysics2DDrawFlags.Pair |
        //     EPhysics2DDrawFlags.CenterOfMass |
        //     EPhysics2DDrawFlags.Joint |
        //     EPhysics2DDrawFlags.Shape;
        if (!this.playerConfig) {
            console.warn("PlayerConfig is not assigned in PlayerController.");
            return;
        }
        this.inputController = new InputController();
        this.playerPhysics = new PlayerPhysics(this.playerConfig);

        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
            this.boxCollider.on(Contact2DType.END_CONTACT, this.onEndContact, this);
        } else {
            console.warn("Collider2D component is missing on PlayerController's node.");
        }

        console.log("PlayerController loaded. Initial grounded state: " + this._isGrounded);
        this.updateBox(this.playerAnimator ? this.playerAnimator.curPlayerState : PlayerState.SMALL);
        GameEvents.on(GameEvent.GOAL_REACHED, this.freeze, this);

        //just for test
        // this.scheduleOnce(() => {
        //     this.changePlayerState(PlayerState.BIG);
        // }, 5);
    }

    start() {
        if (this.inputController) {
            this.inputController.wakeUp();
        }
        this._isFrozen = false;
    }

    update(dt: number) {
        if (!this.inputController || !this.playerPhysics || !this.rigidBody) {
            return;
        }
        const actions = this.inputController.getActions();
        const isGrounded = this.checkGrounded();
        const isJustJump = this.inputController.isJustPressed(KeyAction.JUMP);

        this.playerPhysics.update(dt, actions, isGrounded, isJustJump);

        const vx = this._isFrozen ? 0 : this.playerPhysics.getVx;
        const vy = this.playerPhysics.getVy;

        this.rigidBody.linearVelocity = new Vec2(vx, vy);

        if (this.playerAnimator) {
            this.playerAnimator.tick(vx, vy, isGrounded);
        }
        this.inputController.tick();

        if (this.node.worldPosition.y < this.deathY && !this._isDead) {
            this.triggerDeath();
            console.log("Player has fallen below deathY. Marking as dead.");
        }
    }

    onDestroy() {
        if (this.inputController) {
            console.log("Destroying PlayerController and its InputController.");
            this.inputController.destroy();
        }
        if (this.boxCollider) {
            this.boxCollider.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
            this.boxCollider.off(Contact2DType.END_CONTACT, this.onEndContact, this);
        }
    }

    onBeginContact(selfCollider: BoxCollider2D, otherCollider: BoxCollider2D, contact: IPhysics2DContact | null) {
        console.log("Begin contact with " + otherCollider.node.name);
        if (!contact) {
            console.warn("Contact information is missing in onBeginContact.");
            return;
        }
        if (otherCollider.sensor) return;

        const worldManifold = contact.getWorldManifold();
        const normal = worldManifold.normal;
        console.log("Normal:", normal.x, normal.y);
        const isColliderA = (selfCollider === contact.colliderA);
        const resolvedNormal = isColliderA ? normal : normal.clone().multiplyScalar(-1);
        if (otherCollider.group === PHYSICS_GROUP.GROUND || otherCollider.group === PHYSICS_GROUP.OBJECT) {
            console.log("Contact with " + otherCollider.node.name + " Resolved normal:", resolvedNormal.x, resolvedNormal.y);
            // if (resolvedNormal.y < -0.5) {
            //     this._groundContactCount++;
            //     this._isGrounded = true;
            //     console.log("Grounded! Contact count: " + this._groundContactCount);
            // }
            if (resolvedNormal.y > 0.5) {
                this.handleBumpCeiling();
            }
            if (resolvedNormal.x > 0.5 || resolvedNormal.x < -0.5) {
                this.handleHitWall();
            }
        }
        else if (otherCollider.group === PHYSICS_GROUP.SPECIAL) {
            // if (resolvedNormal.y < -0.5) {
            //     this._groundContactCount++;
            //     this._isGrounded = true;
            //     console.log("Grounded! Contact count: " + this._groundContactCount);
            // }
        }

    }

    onEndContact(selfCollider: BoxCollider2D, otherCollider: BoxCollider2D, contact: IPhysics2DContact | null) {
        if (!contact) return;
        console.log("End contact with " + otherCollider.node.name);
        if (otherCollider.sensor) return;
        const worldManifold = contact.getWorldManifold();
        const normal = worldManifold.normal;

        if (otherCollider.group === PHYSICS_GROUP.GROUND || otherCollider.group === PHYSICS_GROUP.OBJECT || otherCollider.group === PHYSICS_GROUP.SPECIAL) {
            if (this._isHitWall) {
                this._isHitWall = false;
                return;
            }
            // this._groundContactCount--;
            // if (this._groundContactCount <= 0) {
            //     this._isGrounded = false;
            //     this._groundContactCount = 0;
            // }
        }
    }

    updateGroundState(justJump: boolean) {
        // if (justJump) {
        //     this._groundContactCount = (this._groundContactCount > 0) ? this._groundContactCount - 1 : 0;
        //     if (this._groundContactCount === 0) this._isGrounded = false;
        // }
    }

    onStompEnemy() {
        if (this.playerPhysics) {
            this.playerPhysics.requestStomp();
        }
    }

    public freeze() {
        if (this.inputController) {
            this.inputController.snooze();
        }
        this._isFrozen = true;
    }

    public takeDamage(): void {
        if (this._isInvincible) return;

        const state = this.playerAnimator ? this.playerAnimator.curPlayerState : PlayerState.SMALL;

        if (state === PlayerState.BIG) {
            this.setInvincible();
            this.changePlayerState(PlayerState.SMALL);
        }
        else if (state === PlayerState.SMALL) {
            this.triggerDeath();
            console.log("Player has taken damage and is now dead.");
        }

    }

    private triggerDeath(): void {
        if (this._isDead) return;
        this._isDead = true;
        this.changePlayerState(PlayerState.DEAD);
        this.setCollisonBox(false);

        this.scheduleOnce(() => {
            GameEvents.emit(GameEvent.PLAYER_DEAD, () => this.respawn());
        }, 0.2);
    }

    private respawn(): void {
        this._isDead = false;
        this.node.setWorldPosition(this.spawnX, this.spawnY, 0);
        this.changePlayerState(PlayerState.SMALL);
        this.setCollisonBox(true);

        if (this.playerPhysics) {
            this.playerPhysics.forceStopX();
        }
        if (this.rigidBody) {
            this.rigidBody.linearVelocity = Vec2.ZERO;
        }
    }

    private handleBumpCeiling(): void {
        if (this.playerPhysics) {
            this.playerPhysics.requestBumpBack();
        }

    }

    private handleHitWall(): void {
        if (this.playerPhysics) {
            this.playerPhysics.requestHitBack();
        }
        this._isHitWall = true;
    }

    private setInvincible(): void {
        this._isInvincible = true;
        if (this.playerAnimator) {
            this.playerAnimator.startInvincibleEffect();
        }

        this.scheduleOnce(() => {
            this._isInvincible = false;
            if (this.playerAnimator) {
                this.playerAnimator.stopInvincibleEffect();
            }
        }, this.invincibleDuration);
    }

    @property
    smallColliderSize: Vec2 = new Vec2(14, 16);

    @property
    bigColliderSize: Vec2 = new Vec2(14, 28);

    public changePlayerState(newState: PlayerState, updateBox: boolean = true): void {
        if (!this.playerAnimator) return;
        this.playerAnimator.changePlayerState(newState);
        if (updateBox) this.updateBox(newState);
    }

    get isInvincible(): boolean {
        return this._isInvincible;
    }

    private isGrounded(): boolean {
        return this._isGrounded;
    }

    private checkGrounded(): boolean {
        if (this._isDead) return false;
        if (!this.boxCollider) return false;

        const worldScale = this.node.worldScale;
        const pos = this.node.worldPosition;

        const worldHalfW = (this.boxCollider.size.x / 2) * Math.abs(worldScale.x);
        const worldHalfH = (this.boxCollider.size.y / 2) * Math.abs(worldScale.y);
        const offsetY = this.boxCollider.offset.y * Math.abs(worldScale.y);

        const bottom = pos.y + offsetY - worldHalfH;
        const inset = 0.5;
        const feetRect = new Rect(
            pos.x - worldHalfW,  // x
            bottom - 2,           // y
            (worldHalfW - inset) * 2,      // width
            2                     // height
        );

        const hits = PhysicsSystem2D.instance.testAABB(feetRect);

        return hits.some(c => {
            if (c === this.boxCollider || c.sensor || c.group === PHYSICS_GROUP.ENEMY) return false;
            const otherBox = c.worldAABB;
            const isAbove = otherBox.yMax <= bottom + 0.1;
            return isAbove;
        });
    }
    private updateBox(state: PlayerState): void {
        if (!this.boxCollider) return;
        const size = state === PlayerState.BIG
            ? this.bigColliderSize
            : this.smallColliderSize;

        // If changing to big, check if there's room to grow. 
        if (state === PlayerState.BIG) {
            const heightDiff = this.bigColliderSize.y - this.smallColliderSize.y;
            const pos = this.node.worldPosition;

            const p1 = new Vec2(pos.x, pos.y);
            const p2 = new Vec2(pos.x, pos.y + heightDiff);

            const results = PhysicsSystem2D.instance.raycast(p1, p2, ERaycast2DType.Any);
            const blocked = results.some(r => r.collider !== this.boxCollider);

            // 有障礙的話就往下推
            if (blocked) {
                this.node.setWorldPosition(pos.x, pos.y - heightDiff, pos.z);
            }
        }

        this.boxCollider.size.set(size.x, size.y);
        this.scheduleOnce(() => {
            if (!this.boxCollider) return;
            this.boxCollider.size.set(size.x, size.y);
            this.boxCollider.apply();
        }, 0);
    }

    private setCollisonBox(enabled: boolean): void {
        this.scheduleOnce(() => {
            if (!this.boxCollider) return;
            this.boxCollider.enabled = enabled;
        }, 0);
    }
}