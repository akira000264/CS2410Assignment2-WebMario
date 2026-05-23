import { _decorator, Component, RigidBody2D, Vec2, BoxCollider2D, Contact2DType, IPhysics2DContact } from "cc";
import { InputController, KeyAction } from "../core/InputController";
import { PlayerConfig } from "./PlayerConfig";
import { PlayerPhysics } from "../core/PlayerPhysics";
import { PlayerAnimator, PlayerState } from "./PlayerAnimator";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
const { ccclass, property } = _decorator;

@ccclass("PlayerController")
export class PlayerController extends Component {

    private inputController: InputController | null = null;
    private playerPhysics: PlayerPhysics | null = null;

    private _isGrounded: boolean = false;
    private _groundContactCount: number = 0;

    private _isDead: boolean = false;
    @property
    private invincibleDuration: number = 3.0; // 無敵時間（秒）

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

        //just for test
        // this.scheduleOnce(() => {
        //     this.changePlayerState(PlayerState.BIG);
        // }, 5);
    }

    update(dt: number) {
        if (!this.inputController || !this.playerPhysics || !this.rigidBody) {
            return;
        }
        const actions = this.inputController.getActions();
        const isGrounded = this.isGrounded();
        const isJustJump = this.inputController.isJustPressed(KeyAction.JUMP);

        this.playerPhysics.update(dt, actions, isGrounded, isJustJump);

        const vx = this.playerPhysics.getVx;
        const vy = this.playerPhysics.getVy;

        this.rigidBody.linearVelocity = new Vec2(vx, vy);

        if (this.playerAnimator) {
            this.playerAnimator.tick(vx, vy, isGrounded);
        }
        this.inputController.tick();
    }

    onDestroy() {
        if (this.inputController) {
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

        const worldManifold = contact.getWorldManifold();
        const normal = worldManifold.normal;
        console.log("Normal:", normal.x, normal.y);
        const isColliderA = (selfCollider === contact.colliderA);
        const resolvedNormal = isColliderA ? normal : normal.clone().multiplyScalar(-1);
        if (otherCollider.group === PHYSICS_GROUP.GROUND) {
            console.log("Contact with " + otherCollider.node.name + " Resolved normal:", resolvedNormal.x, resolvedNormal.y);
            if (resolvedNormal.y < -0.5) {
                this._groundContactCount++;
                this._isGrounded = true;
                console.log("Grounded! Contact count: " + this._groundContactCount);
            }
            if (resolvedNormal.y > 0.5) {
                this.handleBumpCeiling();
            }
            if (resolvedNormal.x > 0.5 || resolvedNormal.x < -0.5) {
                this.handleHitWall();
            }
        }
        if (otherCollider.group === PHYSICS_GROUP.OBJECT) {
            if (resolvedNormal.y < -0.5) {
                this._groundContactCount++;
                this._isGrounded = true;
            }
            if (resolvedNormal.y > 0.5) {
                this.handleBumpCeiling();
            }
            if (resolvedNormal.x > 0.5 || resolvedNormal.x < -0.5) {
                this.handleHitWall();
            }
        }
    }

    onEndContact(selfCollider: BoxCollider2D, otherCollider: BoxCollider2D, contact: IPhysics2DContact | null) {
        if (!contact) return;
        console.log("End contact with " + otherCollider.node.name);
        const worldManifold = contact.getWorldManifold();
        const normal = worldManifold.normal;

        if (otherCollider.group === PHYSICS_GROUP.GROUND || otherCollider.group === PHYSICS_GROUP.OBJECT) {
            if (this._isHitWall) {
                this._isHitWall = false;
                return;
            }
            this._groundContactCount--;
            if (this._groundContactCount <= 0) {
                this._isGrounded = false;
                this._groundContactCount = 0;
            }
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

    public takeDamage(): void {
        if (this._isInvincible) return;

        const state = this.playerAnimator ? this.playerAnimator.curPlayerState : PlayerState.SMALL;

        if (state === PlayerState.BIG) {
            this.setInvincible();
            this.changePlayerState(PlayerState.SMALL);
        }
        else if (state === PlayerState.SMALL) {
            this.changePlayerState(PlayerState.DEAD);
            this._isDead = true;
            this.setCollisonBox(false);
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

    private updateBox(state: PlayerState): void {
        if (!this.boxCollider) return;
        const size = state === PlayerState.BIG
            ? this.bigColliderSize
            : this.smallColliderSize;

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