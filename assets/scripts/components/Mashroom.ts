import { _decorator, Component, RigidBody2D, BoxCollider2D, Vec2, Contact2DType, IPhysics2DContact } from "cc";
import { PlayerController } from "./PlayerController";
import { PlayerState } from "./PlayerAnimator";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { GameEvents, GameEvent } from "../core/GameEvents";
import { AudioManager, SFX } from "./AudioManager";
const { ccclass, property } = _decorator;

@ccclass("Mushroom")
export class Mushroom extends Component {

    @property(RigidBody2D)
    rigidBody: RigidBody2D | null = null;

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    @property
    moveSpeed: number = 40;

    @property
    scoreValue: number = 500;

    private _moveDir: number = 1;

    onLoad() {
        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    onDestroy() {
        if (this.boxCollider) {
            this.boxCollider.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    update(_dt: number) {
        if (!this.rigidBody) return;
        const vy = this.rigidBody.linearVelocity.y;
        this.rigidBody.linearVelocity = new Vec2(this._moveDir * this.moveSpeed, vy);
    }

    public setMoveDir(dir: number): void {
        this._moveDir = dir;
    }

    private onBeginContact(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (!contact) return;

        console.log(`Mushroom collided with ${otherCollider.node.name}`);

        if (otherCollider.group === PHYSICS_GROUP.GROUND || otherCollider.group === PHYSICS_GROUP.OBJECT) {
            const normal = contact.getWorldManifold().normal;
            if (Math.abs(normal.x) > 0.5) {
                this._moveDir *= -1;
            }
            return;
        }

        if (otherCollider.group === PHYSICS_GROUP.PLAYER) {
            console.log("Mushroom collided with player");
            const player = otherCollider.node.getComponent(PlayerController);
            if (!player) {
                console.warn("PlayerController component not found on player node");
                return;
            }
            if (contact) {
                contact.disabled = true;
            }
            player.changePlayerState(PlayerState.BIG);
            AudioManager.instance?.playSFX(SFX.POWER_UP);
            GameEvents.emit(GameEvent.ADD_SCORE, this.scoreValue);
            this.scheduleOnce(() => {
                this.node.destroy();
            }, 0);
        }
    }
}