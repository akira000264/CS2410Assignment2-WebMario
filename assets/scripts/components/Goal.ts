import { _decorator, Component, BoxCollider2D, Contact2DType, IPhysics2DContact, director } from "cc";
import { PlayerController } from "./PlayerController";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
const { ccclass, property } = _decorator;

@ccclass("Goal")
export class Goal extends Component {

    @property
    nextScene: string = "LevelSelect";

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    private _triggered: boolean = false;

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

    private onBeginContact(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (this._triggered || !contact) return;
        if (otherCollider.group !== PHYSICS_GROUP.PLAYER) return;

        this._triggered = true;
        this.onGoalReached();
    }

    private onGoalReached(): void {
        console.log("Goal reached! Loading next scene: " + this.nextScene);
        this.scheduleOnce(() => {
            director.loadScene(this.nextScene);
        }, 10.0);
    }



}