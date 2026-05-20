import { _decorator, Component, Animation, Node } from "cc";
const { ccclass, property } = _decorator;

export enum PlayerAnimState {
    IDLE = "idle",
    WALK = "walk",
    JUMP = "jump",
}


@ccclass("PlayerAnimator")
export class PlayerAnimator extends Component {
    @property(Animation)
    private animation: Animation | null = null;

    private playerNode: Node | null = null;

    private _curState: PlayerAnimState = PlayerAnimState.IDLE;

    private walkThreshold: number = 0.5;


    protected onLoad(): void {
        if (!this.animation) {
            console.warn("PlayerAnimator: Animation component is not assigned.");
        }
        this.playerNode = this.animation.node;
    }

    public tick(vx: number, _vy: number, isGrounded: boolean): void {
        this.updateFlip(vx);
        this.updateState(vx, isGrounded);
    }

    private updateFlip(vx: number) {
        if (!this.playerNode) {
            return;
        }
        if (vx > this.walkThreshold) {
            this.playerNode.setScale(1, 1, 1);
        } else if (vx < -this.walkThreshold) {
            this.playerNode.setScale(-1, 1, 1);
        }
    }


    private determineState(vx: number, isGrounded: boolean): PlayerAnimState {
        if (!isGrounded) {
            return PlayerAnimState.JUMP;
        }
        if (Math.abs(vx) > this.walkThreshold) {
            return PlayerAnimState.WALK;
        }
        return PlayerAnimState.IDLE;
    }

    private updateState(vx: number, isGrounded: boolean): void {
        const next = this.determineState(vx, isGrounded);
        if (next === this._curState) return;

        this._curState = next;
        this.playClip(next);
    }

    private playClip(state: PlayerAnimState): void {
        if (!this.animation) {
            console.warn("PlayerAnimator: Animation component is not assigned.");
            return;
        }
        const clip = this.animation.getState(state);
        if (!clip) {
            console.warn(`PlayerAnimator: clip "${state}" not found in Animation component.`);
            return;
        }
        this.animation.play(state);
    }

}