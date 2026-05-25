import { _decorator, Component, BoxCollider2D, Contact2DType, IPhysics2DContact, director } from "cc";
import { PlayerController } from "./PlayerController";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { GameEvents, GameEvent } from "../core/GameEvents";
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
        GameEvents.on(GameEvent.GOAL_SCORE_DONE, this.onGoalScoreDone, this);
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
        GameEvents.emit(GameEvent.GOAL_REACHED);
    }

    private onGoalScoreDone(): void {
        console.log("Goal score done! Loading next scene: " + this.nextScene);
        this.scheduleOnce(() => {
            director.loadScene(this.nextScene);
        }, 5.0);
    }


}