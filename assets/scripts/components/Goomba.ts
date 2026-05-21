import { _decorator, Animation, IPhysics2DContact } from "cc";
import { EnemyBase } from "./EnemyBase";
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
        if (this.rigidBody) {
            this.rigidBody.linearVelocity.x = 0;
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