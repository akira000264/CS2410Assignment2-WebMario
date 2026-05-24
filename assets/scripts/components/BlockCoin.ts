import { _decorator, Component, Vec3, tween, Animation } from "cc";
import { GameEvents, GameEvent } from "../core/GameEvents";
const { ccclass, property } = _decorator;

@ccclass("BlockCoin")
export class BlockCoin extends Component {

    @property
    score: number = 200;

    @property
    popHeight: number = 40;

    @property
    popDuration: number = 0.3;

    start() {
        this.playPopAnimation();
    }

    private playPopAnimation(): void {
        const startPos = this.node.position.clone();
        const topPos = new Vec3(startPos.x, startPos.y + this.popHeight, startPos.z);

        tween(this.node)
            .to(this.popDuration, { position: topPos })
            .to(this.popDuration, { position: startPos })
            .call(() => {
                GameEvents.emit(GameEvent.ADD_SCORE, this.score);
                this.node.destroy();
            })
            .start();
    }
}