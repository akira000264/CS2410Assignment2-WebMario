import { _decorator, Component, RigidBody2D, Vec2, BoxCollider2D, Contact2DType, IPhysics2DContact } from "cc";
import { InputController, KeyAction } from "../core/InputController";
import { PlayerConfig } from "./PlayerConfig";
import { PlayerPhysics } from "../core/PlayerPhysics";
import { PlayerAnimator } from "./PlayerAnimator";
const { ccclass, property } = _decorator;

@ccclass("PlayerController")
export class PlayerController extends Component {

    private inputController: InputController | null = null;
    private playerPhysics: PlayerPhysics | null = null;

    private _isGrounded: boolean = false;
    private _groundContactCount: number = 0;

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
        if (normal.y < -0.5) {
            this._groundContactCount++;
            this._isGrounded = true;
            console.log("Grounded! Contact count: " + this._groundContactCount);
        }
    }

    onEndContact(selfCollider: BoxCollider2D, otherCollider: BoxCollider2D, contact: IPhysics2DContact | null) {
        if (!contact) return;

        const worldManifold = contact.getWorldManifold();
        const normal = worldManifold.normal;

        if (normal.y < -0.5) {
            this._groundContactCount--;
            if (this._groundContactCount <= 0) {
                this._isGrounded = false;
                this._groundContactCount = 0;
            }
        }
    }

    private isGrounded(): boolean {
        return this._isGrounded;
    }
}