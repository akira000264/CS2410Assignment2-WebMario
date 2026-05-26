import { _decorator, Component, BoxCollider2D, Contact2DType, IPhysics2DContact, Animation } from "cc";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { GameEvents, GameEvent } from "../core/GameEvents";
import { AudioManager, SFX } from "./AudioManager";
const { ccclass, property } = _decorator;

@ccclass("Coin")
export class Coin extends Component {

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    @property(Animation)
    animation: Animation | null = null;

    @property
    score: number = 200;

    onLoad() {
        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    start() {
        this.animation?.play("spin");
    }

    onDestroy() {
        if (this.boxCollider) {
            this.boxCollider.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    private onBeginContact(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (!contact) return;
        if (otherCollider.group !== PHYSICS_GROUP.PLAYER) return;

        contact.disabled = true;
        GameEvents.emit(GameEvent.ADD_SCORE, this.score);
        AudioManager.instance?.playSFX(SFX.COIN);

        this.scheduleOnce(() => this.node.destroy(), 0);
    }
}