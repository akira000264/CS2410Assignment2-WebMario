import { _decorator, Animation, IPhysics2DContact, instantiate } from "cc";
import { EnemyBase } from "./EnemyBase";
import { GameEvents, GameEvent } from "../core/GameEvents";
import { FloatingScore } from "./FloatingScore";
import { AudioManager, SFX } from "./AudioManager";
const { ccclass, property } = _decorator;

@ccclass("Goomba")
export class Goomba extends EnemyBase {

    @property(Animation)
    animation: Animation | null = null;

    @property
    deadLingerTime: number = 0.4;


    private _flipSchedule: Function | null = null;

    onLoad() {
        super.onLoad();
        this.animation?.play("walk");

        const fliptime = 0.30;
        this._flipSchedule = () => {
            if (!this.animation) return;
            const currentScale = this.animation.node.scale;
            this.animation.node.setScale(-currentScale.x, 1, 1);
        };
        this.schedule(this._flipSchedule, fliptime);
    }


    protected onStomped(): void {
        this._isDead = true;
        this.unscheduleAllCallbacks();
        AudioManager.instance?.playSFX(SFX.STOMP);
        GameEvents.emit(GameEvent.ADD_SCORE, this.scoreValue);
        if (this.rigidBody) {
            this.rigidBody.linearVelocity.x = 0;
        }
        if (this.floatingScorePrefab) {
            const scoreNode = instantiate(this.floatingScorePrefab);
            if (this.node.parent) {
                this.node.parent.addChild(scoreNode);
                scoreNode.setPosition(this.node.position);
                const floatingScore = scoreNode.getComponent(FloatingScore);
                if (floatingScore) {
                    floatingScore.show(this.scoreValue);
                } else {
                    console.warn("FloatingScore component not found on floatingScorePrefab.");
                }
            }

        }
        if (this.animation) {
            this.animation.play("dead");
            this.scheduleOnce(() => {
                this.node.destroy();
            }, this.deadLingerTime);
        } else {
            this.node.destroy();
        }

    }
}